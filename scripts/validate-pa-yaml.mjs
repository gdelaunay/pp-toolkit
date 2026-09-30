// Remplace `pac canvas validate` (retiré) : syntaxe YAML + schéma officiel pa.yaml v3.0.
// Usage : node scripts/validate-pa-yaml.mjs [dossier-ou-fichier ...]   (défaut : apps/)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import Ajv from 'ajv';
import { parseDocument, LineCounter } from 'yaml';

const root = resolve(import.meta.dirname, '..');
const schema = parseDocument(readFileSync(join(root, 'tools/pa.schema.yaml'), 'utf8')).toJS();

// Le schéma Microsoft (v3.0) contient au moins une regex invalide (parenthèse non ouverte) : on retire ces patterns
function dropInvalidPatterns(node) {
  if (!node || typeof node !== 'object') return;
  if (typeof node.pattern === 'string') {
    try { new RegExp(node.pattern, 'u'); } catch { delete node.pattern; }
  }
  Object.values(node).forEach(dropInvalidPatterns);
}
dropInvalidPatterns(schema);

const validate = new Ajv({ allErrors: true, strict: false }).compile(schema);

function collect(path) {
  if (statSync(path).isFile()) return path.endsWith('.pa.yaml') ? [path] : [];
  return readdirSync(path).flatMap((name) => collect(join(path, name)));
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

const targets = process.argv.slice(2).length ? process.argv.slice(2) : [join(root, 'apps')];
const files = targets.flatMap((t) => collect(resolve(t)));
let errors = 0;

for (const file of files) {
  const rel = relative(root, file);
  const lineCounter = new LineCounter();
  const doc = parseDocument(readFileSync(file, 'utf8'), { lineCounter, prettyErrors: false });

  for (const e of doc.errors) {
    const { line, col } = lineCounter.linePos(e.pos[0]);
    console.error(`${rel}:${line}:${col}: erreur YAML: ${e.message.split('\n')[0]}`);
    errors++;
  }
  if (doc.errors.length) continue;

  if (!validate(doc.toJS() ?? {})) {
    for (const e of validate.errors) {
      const line = lineOf(doc, lineCounter, e.instancePath);
      const extra = e.params?.additionalProperty ? ` (${e.params.additionalProperty})` : '';
      console.error(`${rel}:${line}: schéma: ${e.instancePath || '/'} ${e.message}${extra}`);
      errors++;
    }
  }
}

console.log(`${files.length} fichier(s) .pa.yaml vérifié(s), ${errors} erreur(s).`);
process.exit(errors ? 1 : 0);
