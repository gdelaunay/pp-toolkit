// Remplace `pac canvas validate` (retiré) : syntaxe YAML + schéma officiel pa.yaml v3.0.
// pac canvas pack n'analyse pas le YAML : sans ce contrôle, les erreurs n'apparaissent qu'à l'ouverture dans Studio.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv from 'ajv';
import { parseDocument } from 'yaml';
import { checkYaml } from '../../core/yaml-schema.mjs';
import { tr } from '../../core/i18n.mjs';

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

const check = (file) => checkYaml(file, schemaValidator()).diagnostics;

export default {
  id: 'pa-yaml-schema',
  description: tr`Syntaxe YAML et schéma officiel pa.yaml v3.0 des sources canvas`,
  match: (file) => file.endsWith('.pa.yaml'),
  run: (files) => files.flatMap(check),
};
