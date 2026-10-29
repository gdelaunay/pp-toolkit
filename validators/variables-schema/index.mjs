// Variables d'environnement (variables.yaml) : syntaxe YAML, schéma variables.schema.yaml, noms en double
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import { parse } from 'yaml';
import { checkYaml, lineOf } from '../../core/yaml-schema.mjs';

const schemaPath = join(import.meta.dirname, '../../reference/schemas/variables.schema.yaml');

let compiled;
function schemaValidator() {
  compiled ??= new Ajv2020({ allErrors: true, strict: false }).compile(parse(readFileSync(schemaPath, 'utf8')));
  return compiled;
}

// Erreurs de schéma de données déjà lues (pp variables pull, avant écriture)
export function schemaErrors(data) {
  const validate = schemaValidator();
  return validate(data) ? [] : validate.errors.map((e) => `${e.instancePath || '/'} ${e.message}`);
}

export default {
  id: 'variables-schema',
  description: 'Variables d\'environnement : syntaxe, schéma variables.schema.yaml, noms en double',
  match: (file) => /[\\/]variables\.ya?ml$/i.test(file),
  run(files, { project }) {
    return files.filter((f) => f === project.paths.variables).flatMap((file) => {
      const { diagnostics, doc, lineCounter, data } = checkYaml(file, schemaValidator());
      if (!data) return diagnostics;
      const seen = new Map();
      data.EnvironmentVariables.forEach((v, i) => {
        const name = v.Name.toLowerCase();
        if (seen.has(name)) {
          diagnostics.push({ file, line: lineOf(doc, lineCounter, `/EnvironmentVariables/${i}/Name`), severity: 'error', rule: 'model', message: `variable '${v.Name}' en double (voir la n° ${seen.get(name) + 1})` });
        } else seen.set(name, i);
      });
      return diagnostics;
    });
  },
};
