// Données Dataverse (data/*.yaml, data/*.csv) : syntaxe, schéma data.schema.yaml, en-tête des CSV,
// puis, sans connexion, valeurs et clés des tables décrites dans tables/*.yaml. Le reste est vérifié par le plan.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import { parse } from 'yaml';
import { parseCsv } from '../../core/csv.mjs';
import { checkYaml, lineOf } from '../../core/yaml-schema.mjs';

const schemaPath = join(import.meta.dirname, '../../reference/schemas/data.schema.yaml');

let compiled;
function schemaValidator() {
  compiled ??= new Ajv2020({ allErrors: true, strict: false }).compile(parse(readFileSync(schemaPath, 'utf8')));
  return compiled;
}

// Noms comparés sans casse, avec ou sans préfixe de publisher (pptst_code ≡ Code) : le préfixe n'est connu qu'en ligne
const names = (name) => [name.toLowerCase(), name.replace(/^[a-z0-9]+_/i, '').toLowerCase()];

const labels = (label) => (label && typeof label === 'object' ? Object.values(label) : [label]).map(String);
const optionLabels = (options) => (options ?? []).flatMap((o) => labels(typeof o === 'object' ? o.Label : o));

// Tables de tables/*.yaml : colonnes (avec les options des choix) et clé par défaut
function specTables(root) {
  const dir = join(root, 'tables');
  const tables = new Map();
  if (!existsSync(dir)) return tables;
  const specs = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).map((f) => {
    try {
      return parse(readFileSync(join(dir, f), 'utf8')) ?? {};
    } catch {
      return {};
    }
  });
  const optionSets = new Map(specs.flatMap((s) => s.GlobalOptionSets ?? []).map((o) => [o.Name?.toLowerCase(), optionLabels(o.Options)]));
  for (const table of specs.flatMap((s) => s.Tables ?? [])) {
    const columns = new Map();
    const add = (spec) => {
      const options = spec.Options ? optionLabels(spec.Options) : spec.GlobalOptionSet ? optionSets.get(spec.GlobalOptionSet.toLowerCase()) : undefined;
      columns.set(spec.SchemaName.toLowerCase(), { ...spec, options });
    };
    if (table.PrimaryName) add({ ...table.PrimaryName, AttributeType: 'String' });
    (table.Attributes ?? []).forEach(add);
    const key = table.Keys?.length === 1 ? table.Keys[0].KeyAttributes : table.PrimaryName && [table.PrimaryName.SchemaName];
    tables.set((table.SchemaName ?? table.LogicalName).toLowerCase(), { columns, key: table.SchemaName ? key : undefined });
  }
  return tables;
}

const find = (map, name) => names(name).map((n) => map.get(n)).find(Boolean);

const isNumber = (v) => typeof v === 'number' || /^-?\d+([.,]\d+)?$/.test(String(v).trim());

// Erreur sur la valeur d'une colonne connue, sinon undefined
function valueError(column, value) {
  if (value === null) return undefined;
  const scalar = typeof value !== 'object';
  const option = (v) => isNumber(v) || !column.options || column.options.some((o) => o.toLowerCase() === String(v).trim().toLowerCase())
    ? undefined : `option '${v}' inconnue (${column.options.join(', ')})`;
  switch (column.AttributeType) {
    case 'String': case 'Memo': return scalar ? undefined : 'texte attendu';
    case 'Integer': case 'Decimal': case 'Double': case 'Money': return scalar && isNumber(value) ? undefined : `nombre attendu : '${value}'`;
    case 'DateTime': return scalar && /^\d{4}-\d{2}-\d{2}/.test(String(value)) ? undefined : `date ISO attendue : '${value}'`;
    case 'Boolean': {
      const allowed = ['true', 'false', '0', '1', 'oui', 'non', 'yes', 'no', ...[column.TrueOption, column.FalseOption].filter(Boolean).flatMap(labels).map((l) => l.toLowerCase())];
      return scalar && allowed.includes(String(value).toLowerCase()) ? undefined : `booléen attendu : '${value}'`;
    }
    case 'Picklist': return scalar ? option(value) : 'libellé ou valeur attendu';
    case 'MultiSelectPicklist': return (Array.isArray(value) ? value : scalar ? String(value).split(';') : [{}]).map((v) => (typeof v === 'object' ? 'liste de libellés attendue' : option(v))).find(Boolean);
    case 'Lookup': return Array.isArray(value) ? 'une seule cible attendue' : undefined;
    default: return `type ${column.AttributeType} non géré par pp data`;
  }
}

// Contrôles communs aux YAML et aux CSV : valeurs des colonnes connues, clés en double
function checkRecords({ table, key, records }, tables, report) {
  const spec = find(tables, table);
  if (!spec) return;
  const keyNames = key ?? spec.key;
  const seen = new Map();
  records.forEach((record, i) => {
    for (const [name, value] of Object.entries(record.values)) {
      const column = find(spec.columns, name);
      const error = column && valueError(column, value);
      if (error) report(record.path(name), `${name} : ${error}`);
    }
    if (!keyNames || record.id) return;
    const values = keyNames.map((k) => Object.entries(record.values).find(([n]) => names(n).some((x) => names(k).includes(x)))?.[1]);
    if (values.some((v) => v === undefined || v === null)) return;
    const id = values.map((v) => JSON.stringify(v).toLowerCase()).join('|');
    if (seen.has(id)) report(record.path(), `enregistrement en double : même clé (${keyNames.join(', ')}) que l'enregistrement ${seen.get(id) + 1}`);
    else seen.set(id, i);
  });
}

function checkCsv(file, tables) {
  const diagnostics = [];
  const report = (line, message, rule = 'model') => diagnostics.push({ file, line, severity: 'error', rule, message });
  const [header, ...rows] = parseCsv(readFileSync(file, 'utf8'));
  if (!header) return [{ file, line: 1, severity: 'error', rule: 'csv', message: 'fichier vide : ligne d\'en-tête attendue' }];
  const columns = header.cells.map((c) => c.trim());
  columns.forEach((c, i) => {
    if (!c) report(1, `colonne ${i + 1} sans nom`, 'csv');
    else if (columns.indexOf(c) !== i) report(1, `colonne '${c}' en double`, 'csv');
  });
  for (const row of rows) if (row.cells.length > columns.length) report(row.line, `${row.cells.length} cellules pour ${columns.length} colonnes`, 'csv');
  if (diagnostics.length) return diagnostics;
  const table = basename(file, extname(file));
  // Clé primaire (<table>id, comme l'export natif) : équivalent d'Id
  const idColumn = columns.findIndex((c) => names(c).some((n) => names(table).some((t) => n === `${t}id`)));
  const records = rows.map((row) => ({
    values: Object.fromEntries(columns.map((c, i) => [c, row.cells[i] ?? '']).filter(([, v]) => v !== '' && v !== 'null')),
    id: row.cells[idColumn],
    path: () => row.line,
  }));
  checkRecords({ table, records }, tables, (line, message) => report(line, message));
  return diagnostics;
}

function checkYamlFile(file, tables) {
  const { diagnostics, doc, lineCounter, data } = checkYaml(file, schemaValidator());
  if (!data) return diagnostics;
  const report = (path, message) => diagnostics.push({ file, line: lineOf(doc, lineCounter, path), severity: 'error', rule: 'model', message });
  const records = data.Records.map(({ Id, ManyToMany, ...values }, i) => ({ id: Id, values, path: (name) => `/Records/${i}${name ? `/${name}` : ''}` }));
  checkRecords({ table: data.Table ?? basename(file, extname(file)), key: data.Key && [data.Key].flat(), records }, tables, report);
  return diagnostics;
}

export default {
  id: 'data-schema',
  description: 'Données Dataverse : syntaxe, schéma data.schema.yaml, en-tête CSV, valeurs et clés',
  match: (file) => /[\\/]data[\\/][^\\/]+\.(ya?ml|csv)$/i.test(file),
  run(files, { project }) {
    // Seulement le dossier data/ du projet (pas un dossier data/ d'une app ou d'une solution)
    const own = files.filter((f) => dirname(f) === project.paths.data);
    const tables = specTables(project.root);
    return own.flatMap((file) => (/\.csv$/i.test(file) ? checkCsv(file, tables) : checkYamlFile(file, tables)));
  },
};
