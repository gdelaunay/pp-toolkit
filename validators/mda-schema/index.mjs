// Apps model-driven (mda/*.yaml) : syntaxe YAML, schéma mda.schema.yaml, noms uniques en double
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import { parse } from 'yaml';
import { checkYaml, lineOf } from '../../core/yaml-schema.mjs';

let compiled;
const schemaValidator = () => (compiled ??= new Ajv2020({ allErrors: true, strict: false }).compile(parse(readFileSync(join(import.meta.dirname, '../../reference/schemas/mda.schema.yaml'), 'utf8'))));

export default {
  id: 'mda-schema',
  description: 'Apps model-driven : syntaxe, schéma mda.schema.yaml, noms uniques en double',
  match: (file) => /[\\/]mda[\\/][^\\/]+\.ya?ml$/.test(file),
  run(files) {
    const diagnostics = [];
    const names = new Map();
    for (const file of files) {
      const result = checkYaml(file, schemaValidator());
      diagnostics.push(...result.diagnostics);
      const { doc, lineCounter, data } = result;
      if (!data) continue;
      const name = data.UniqueName.toLowerCase();
      if (names.has(name)) diagnostics.push({ file, line: lineOf(doc, lineCounter, '/UniqueName'), severity: 'error', rule: 'model', message: `App '${data.UniqueName}' déjà décrite dans ${names.get(name)}` });
      names.set(name, file);
    }
    return diagnostics;
  },
};
