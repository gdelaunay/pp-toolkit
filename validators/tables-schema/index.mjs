// Specs de tables Dataverse (tables/*.yaml) : syntaxe YAML, schéma tables.schema.yaml, puis cohérence entre éléments
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import { parse } from 'yaml';
import { checkYaml, lineOf } from '../../core/yaml-schema.mjs';

const schemaPath = join(import.meta.dirname, '../../reference/schemas/tables.schema.yaml');

let compiled;
function schemaValidator() {
  compiled ??= new Ajv2020({ allErrors: true, strict: false }).compile(parse(readFileSync(schemaPath, 'utf8')));
  return compiled;
}

// Erreurs de schéma de données déjà lues (pp tables pull, avant écriture)
export function schemaErrors(data) {
  const validate = schemaValidator();
  if (validate(data)) return [];
  return validate.errors.filter((e) => e.keyword !== 'if').map((e) => `${e.instancePath || '/'} ${e.message}`);
}

const key = (name) => name.toLowerCase();

// Contrôles que le schéma ne peut pas exprimer. Les références inconnues du YAML ne sont que des avertissements :
// elles peuvent viser des éléments qui existent déjà dans l'environnement.
function checkModel(files) {
  const diagnostics = [];
  const tables = new Map();
  const optionSets = new Map();
  const relations = new Set();

  for (const { file, doc, lineCounter, data } of files) {
    const report = (path, message, severity = 'error') =>
      diagnostics.push({ file, line: lineOf(doc, lineCounter, path), severity, rule: 'model', message });

    data.GlobalOptionSets?.forEach((set, i) => {
      if (optionSets.has(key(set.Name))) report(`/GlobalOptionSets/${i}/Name`, `Choix global '${set.Name}' déjà défini`);
      optionSets.set(key(set.Name), set);
      checkOptions(set.Options, `/GlobalOptionSets/${i}/Options`, report);
    });

    data.Tables?.forEach((table, t) => {
      const name = table.SchemaName ?? table.LogicalName;
      if (tables.has(key(name))) report(`/Tables/${t}`, `Table '${name}' déjà définie`);
      tables.set(key(name), { table, path: `/Tables/${t}`, report });

      const columns = new Set();
      if (table.PrimaryName) columns.add(key(table.PrimaryName.SchemaName));
      table.Attributes?.forEach((attr, a) => {
        const path = `/Tables/${t}/Attributes/${a}`;
        if (columns.has(key(attr.SchemaName))) report(`${path}/SchemaName`, `Colonne '${attr.SchemaName}' déjà définie dans '${name}'`);
        columns.add(key(attr.SchemaName));
        if (attr.MinValue !== undefined && attr.MaxValue !== undefined && attr.MinValue > attr.MaxValue) {
          report(path, 'MinValue supérieur à MaxValue');
        }
        if (attr.DateTimeBehavior === 'DateOnly' && attr.Format !== 'DateOnly') {
          report(`${path}/DateTimeBehavior`, 'DateTimeBehavior DateOnly impose Format: DateOnly');
        }
        if (attr.Options) checkOptions(attr.Options, `${path}/Options`, report);
      });

      table.ManyToMany?.forEach((rel, i) => {
        const id = key(rel.SchemaName ?? `${name}_${rel.Target}`);
        if (relations.has(id)) report(`/Tables/${t}/ManyToMany/${i}`, `Relation N:N '${rel.SchemaName ?? `${name} ↔ ${rel.Target}`}' déjà définie`);
        relations.add(id);
      });

      table.Keys?.forEach((k, i) => k.KeyAttributes.forEach((col, c) => {
        if (!columns.has(key(col))) report(`/Tables/${t}/Keys/${i}/KeyAttributes/${c}`, `Colonne '${col}' absente du YAML de '${name}' (doit exister dans l'environnement)`, 'warning');
      }));
    });
  }

  // Références entre fichiers, une fois toutes les tables et tous les choix connus
  for (const { table, path, report } of tables.values()) {
    table.Attributes?.forEach((attr, a) => {
      if (attr.GlobalOptionSet && !optionSets.has(key(attr.GlobalOptionSet))) {
        report(`${path}/Attributes/${a}/GlobalOptionSet`, `Choix global '${attr.GlobalOptionSet}' absent du YAML (doit exister dans l'environnement)`, 'warning');
      }
    });
  }
  return diagnostics;
}

function checkOptions(options, path, report) {
  const labels = new Set();
  const values = new Set();
  options.forEach((option, i) => {
    const { Label, Value } = typeof option === 'string' ? { Label: option } : option;
    if (labels.has(key(Label))) report(`${path}/${i}`, `Option '${Label}' en double`);
    labels.add(key(Label));
    if (Value !== undefined) {
      if (values.has(Value)) report(`${path}/${i}/Value`, `Valeur ${Value} en double`);
      values.add(Value);
    }
  });
}

export default {
  id: 'tables-schema',
  description: 'Specs de tables Dataverse : syntaxe YAML, schéma tables.schema.yaml, cohérence',
  match: (file) => /[\\/]tables[\\/][^\\/]+\.ya?ml$/.test(file),
  run(files) {
    const results = files.map((file) => ({ file, ...checkYaml(file, schemaValidator()) }));
    const valid = results.filter((r) => r.data);
    // Cohérence seulement si tous les fichiers sont valides : sinon les références seraient faussées
    const model = valid.length === results.length ? checkModel(valid) : [];
    return [...results.flatMap((r) => r.diagnostics), ...model];
  },
};
