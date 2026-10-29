// Vues (views/*.yaml) et formulaires (forms/*.yaml) : syntaxe YAML, schémas views et forms.schema.yaml, noms en double
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import { parse } from 'yaml';
import { checkYaml, lineOf } from '../../core/yaml-schema.mjs';

const compiled = {};
function schemaValidator(kind) {
  compiled[kind] ??= new Ajv2020({ allErrors: true, strict: false }).compile(parse(readFileSync(join(import.meta.dirname, `../../reference/schemas/${kind}.schema.yaml`), 'utf8')));
  return compiled[kind];
}

// Erreurs de schéma d'une spec, pour le pull qui la valide avant d'écrire
export function schemaErrors(kind, data) {
  const validate = schemaValidator(kind);
  return validate(data) ? [] : validate.errors.map((e) => `${e.instancePath || '/'} ${e.message}`);
}

const pattern = /[\\/](views|forms)[\\/][^\\/]+\.ya?ml$/;

export default {
  id: 'views-forms-schema',
  description: 'Vues et formulaires : syntaxe, schémas views et forms.schema.yaml, noms en double',
  match: (file) => pattern.test(file),
  run(files) {
    const diagnostics = [];
    const tables = new Map();
    for (const file of files) {
      const kind = pattern.exec(file)[1];
      const result = checkYaml(file, schemaValidator(kind));
      diagnostics.push(...result.diagnostics);
      const { doc, lineCounter, data } = result;
      if (!data) continue;
      const report = (path, message) => diagnostics.push({ file, line: lineOf(doc, lineCounter, path), severity: 'error', rule: 'model', message });
      const table = `${kind}:${data.Table.toLowerCase()}`;
      if (tables.has(table)) report('/Table', `Table '${data.Table}' déjà décrite dans ${tables.get(table)}`);
      tables.set(table, file);

      const unique = (items, path, what) => {
        const seen = new Set();
        items?.forEach((item, i) => {
          const name = item.Name.toLowerCase();
          if (seen.has(name)) report(`${path}/${i}/Name`, `${what} '${item.Name}' en double`);
          seen.add(name);
        });
      };
      unique(data.Views, '/Views', 'Vue');
      unique(data.Forms, '/Forms', 'Formulaire');
      data.Forms?.forEach((form, f) => {
        unique(form.Tabs, `/Forms/${f}/Tabs`, 'Onglet');
        const sections = form.Tabs.flatMap((tab, t) => tab.Sections.map((s, i) => ({ ...s, path: `/Forms/${f}/Tabs/${t}/Sections/${i}` })));
        const seen = new Set();
        const fields = new Set();
        for (const s of sections) {
          if (seen.has(s.Name.toLowerCase())) report(`${s.path}/Name`, `Section '${s.Name}' en double dans le formulaire`);
          seen.add(s.Name.toLowerCase());
          s.Columns.forEach((c, i) => {
            if (fields.has(c.toLowerCase())) report(`${s.path}/Columns/${i}`, `Colonne '${c}' déjà placée dans le formulaire`);
            fields.add(c.toLowerCase());
          });
        }
      });
    }
    return diagnostics;
  },
};
