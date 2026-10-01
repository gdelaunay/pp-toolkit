// Remplace `pac canvas validate` (retiré) : syntaxe YAML + schéma officiel pa.yaml v3.0.
// pac canvas pack n'analyse pas le YAML : sans ce contrôle, les erreurs n'apparaissent qu'à l'ouverture dans Studio.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv from 'ajv';
import { parseDocument, LineCounter } from 'yaml';

const schemaPath = join(import.meta.dirname, '../../reference/schemas/pa.schema.yaml');

// Le schéma Microsoft (v3.0) contient au moins une regex invalide (parenthèse non ouverte) : on retire ces patterns
function dropInvalidPatterns(node) {
  if (!node || typeof node !== 'object') return;
  if (typeof node.pattern === 'string') {
    try { new RegExp(node.pattern, 'u'); } catch { delete node.pattern; }
  }
  Object.values(node).forEach(dropInvalidPatterns);
}

let compiled;
function schemaValidator() {
  if (!compiled) {
    const schema = parseDocument(readFileSync(schemaPath, 'utf8')).toJS();
    dropInvalidPatterns(schema);
    compiled = new Ajv({ allErrors: true, strict: false }).compile(schema);
  }
  return compiled;
}

// Position (ligne) d'un chemin JSON dans le document YAML, pour des erreurs cliquables
function lineOf(doc, lineCounter, instancePath) {
  const keys = instancePath.split('/').slice(1).map((k) => k.replace(/~1/g, '/').replace(/~0/g, '~'));
  // Remonte vers le parent le plus proche qui existe dans le YAML
  for (let n = keys.length; n >= 0; n--) {
    const node = n ? doc.getIn(keys.slice(0, n), true) : doc.contents;
    if (node?.range) return lineCounter.linePos(node.range[0]).line;
  }
  return 1;
}

function check(file) {
  const lineCounter = new LineCounter();
  const doc = parseDocument(readFileSync(file, 'utf8'), { lineCounter, prettyErrors: false });

  if (doc.errors.length) {
    return doc.errors.map((e) => {
      const { line, col } = lineCounter.linePos(e.pos[0]);
      return { file, line, col, severity: 'error', rule: 'syntax', message: e.message.split('\n')[0] };
    });
  }

  const validate = schemaValidator();
  if (validate(doc.toJS() ?? {})) return [];
  return validate.errors.map((e) => {
    const extra = e.params?.additionalProperty ? ` (${e.params.additionalProperty})` : '';
    return {
      file,
      line: lineOf(doc, lineCounter, e.instancePath),
      severity: 'error',
      rule: 'schema',
      message: `${e.instancePath || '/'} ${e.message}${extra}`,
    };
  });
}

export default {
  id: 'pa-yaml-schema',
  description: 'Syntaxe YAML et schéma officiel pa.yaml v3.0 des sources canvas',
  match: (file) => file.endsWith('.pa.yaml'),
  run: (files) => files.flatMap(check),
};
