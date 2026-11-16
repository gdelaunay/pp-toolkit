// Validation d'un fichier YAML contre un schéma JSON compilé par Ajv, avec des diagnostics positionnés (validators/index.mjs)
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import { parse, parseDocument, LineCounter } from 'yaml';
import { tr } from './i18n.mjs';

// Schémas du référentiel : reference/schemas/<nom>.schema.yaml
const SCHEMAS = join(import.meta.dirname, '../reference/schemas');
const compiled = new Map();

// Validateur Ajv d'un schéma du référentiel, compilé une seule fois (partagé par les validateurs et les pull)
export function schemaOf(name) {
  let validate = compiled.get(name);
  if (!validate) {
    validate = new Ajv2020({ allErrors: true, strict: false }).compile(parse(readFileSync(join(SCHEMAS, `${name}.schema.yaml`), 'utf8')));
    compiled.set(name, validate);
  }
  return validate;
}

// Erreurs de schéma d'une donnée déjà lue (pull qui valide avant d'écrire). Les échecs if/then font
// doublon avec l'erreur précise qui les cause : filtrés, comme dans checkYaml.
export function schemaErrors(name, data) {
  const validate = schemaOf(name);
  return validate(data) ? [] : validate.errors.filter((e) => e.keyword !== 'if').map((e) => `${e.instancePath || '/'} ${e.message}`);
}

// Parse mémoïsé par fichier (mtime + taille) : une même source est relue par plusieurs validateurs à chaque
// passe (pa-yaml-schema, pa-controls, pa-qa, pa-formulas…) ; un seul parse suffit. Les documents ne sont
// que lus par les validateurs, jamais mutés : le partage est sûr.
const parsed = new Map();

export function parseYaml(file) {
  const { mtimeMs, size } = statSync(file);
  const hit = parsed.get(file);
  if (hit && hit.mtimeMs === mtimeMs && hit.size === size) return hit;
  const lineCounter = new LineCounter();
  const doc = parseDocument(readFileSync(file, 'utf8'), { lineCounter, prettyErrors: false });
  const entry = { doc, lineCounter, mtimeMs, size };
  parsed.set(file, entry);
  return entry;
}

// Position (ligne) d'un chemin JSON (/a/0/b) dans le document YAML, pour des erreurs cliquables
export function lineOf(doc, lineCounter, instancePath) {
  const keys = instancePath.split('/').slice(1).map((k) => k.replace(/~1/g, '/').replace(/~0/g, '~'));
  // Remonte vers le parent le plus proche qui existe dans le YAML
  for (let n = keys.length; n >= 0; n--) {
    const node = n ? doc.getIn(keys.slice(0, n), true) : doc.contents;
    if (node?.range) return lineCounter.linePos(node.range[0]).line;
  }
  return 1;
}

// Erreurs de syntaxe, sinon erreurs de schéma. Renvoie aussi le document pour des contrôles supplémentaires.
export function checkYaml(file, validate) {
  const { doc, lineCounter } = parseYaml(file);

  if (doc.errors.length) {
    const diagnostics = doc.errors.map((e) => {
      const { line, col } = lineCounter.linePos(e.pos[0]);
      return { file, line, col, severity: 'error', rule: 'syntax', message: e.message.split('\n')[0] };
    });
    return { diagnostics };
  }

  const data = doc.toJS() ?? {};
  if (validate(data)) return { diagnostics: [], doc, lineCounter, data };
  // Les échecs de if/then font doublon avec l'erreur précise qui les cause
  const diagnostics = validate.errors.filter((e) => e.keyword !== 'if').map((e) => {
    const extra = e.params?.additionalProperty ?? e.params?.unevaluatedProperty;
    return {
      file,
      line: lineOf(doc, lineCounter, e.instancePath),
      severity: 'error',
      rule: 'schema',
      message: e.keyword === 'false schema'
        ? tr`${e.instancePath} : propriété non autorisée ici`
        : `${e.instancePath || '/'} ${e.message}${extra ? ` (${extra})` : ''}`,
    };
  });
  return { diagnostics, doc, lineCounter };
}
