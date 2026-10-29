// Références de connexion (connections.yaml) : syntaxe YAML, schéma connections.schema.yaml, noms en double
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import { parse } from 'yaml';
import { checkYaml, lineOf } from '../../core/yaml-schema.mjs';

const schemaPath = join(import.meta.dirname, '../../reference/schemas/connections.schema.yaml');

let compiled;
function schemaValidator() {
  compiled ??= new Ajv2020({ allErrors: true, strict: false }).compile(parse(readFileSync(schemaPath, 'utf8')));
  return compiled;
}

// Erreurs de schéma de données déjà lues (pp connections pull, avant écriture)
export function schemaErrors(data) {
  const validate = schemaValidator();
  return validate(data) ? [] : validate.errors.map((e) => `${e.instancePath || '/'} ${e.message}`);
}

export default {
  id: 'connections-schema',
  description: 'Références de connexion : syntaxe, schéma connections.schema.yaml, noms en double',
  match: (file) => /[\\/]connections\.ya?ml$/i.test(file),
  run(files, { project }) {
    return files.filter((f) => f === project.paths.connections).flatMap((file) => {
      const { diagnostics, doc, lineCounter, data } = checkYaml(file, schemaValidator());
      if (!data) return diagnostics;
      const seen = new Map();
      data.ConnectionReferences.forEach((ref, i) => {
        const name = ref.Name.toLowerCase();
        if (seen.has(name)) {
          diagnostics.push({ file, line: lineOf(doc, lineCounter, `/ConnectionReferences/${i}/Name`), severity: 'error', rule: 'model', message: `référence '${ref.Name}' en double (voir la n° ${seen.get(name) + 1})` });
        } else seen.set(name, i);
      });
      return diagnostics;
    });
  },
};
