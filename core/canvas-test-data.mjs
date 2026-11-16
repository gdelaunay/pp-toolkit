// Données de test d'une canvas app (tests/data/*.yaml, *.csv), au format de `pp data` (docs/fr/data.md) : lues, vérifiées et
// normalisées hors ligne d'après les tables de l'app (.msapr), puis chargées par le runtime au début de chaque cas.
// Sortie : { <source>: [{ <colonne>: valeur }] } ; choix en libellé, lookup en GUID de la ligne visée, clé primaire toujours renseignée.
import { randomUUID } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { isMap, isSeq, LineCounter, parseDocument } from 'yaml';
import { GUID, readDataFile } from './data.mjs';
import { tr } from './i18n.mjs';

export const DATA_DIR = join('tests', 'data');

const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase();
// Colonne par nom d'affichage, nom logique ou nom logique sans préfixe d'éditeur (Code → pptst_code, comme pp data)
const unprefixed = (name) => name?.slice(name.indexOf('_') + 1);
const findColumn = (source, key) => source.columns.find((c) => [c.name, c.logical, c.display].some((n) => same(n, key)))
  ?? source.columns.find((c) => c.type !== 'Relation' && [c.name, c.logical].some((n) => n?.includes('_') && same(unprefixed(n), key)));

// Ligne de chaque enregistrement d'un YAML (Records)
function yamlLines(file) {
  const lineCounter = new LineCounter();
  const records = parseDocument(readFileSync(file, 'utf8'), { lineCounter }).get('Records', true);
  return isSeq(records) ? records.items.map((r) => (isMap(r) && r.range ? lineCounter.linePos(r.range[0]).line : undefined)) : [];
}

// dataSources : sortie de dataSources() (validators/pa-formulas/model.mjs). Erreurs levées ensemble, avant l'exécution
export function testData(appDir, dataSources) {
  const dir = join(appDir, DATA_DIR);
  if (!existsSync(dir)) return {};
  const errors = [];
  const tables = dataSources.sources.filter((s) => s.kind === 'cds' && s.columns);
  const loaded = new Map(); // source → [{ row, where, lookups: [{ column, ref, where }] }]

  for (const name of readdirSync(dir).filter((f) => /\.(ya?ml|csv)$/i.test(f) && !f.startsWith('_')).sort()) {
    const file = join(dir, name);
    const at = (line) => `${relative(appDir, file)}${line ? `:${line}` : ''}`;
    let data;
    try { data = readDataFile(file); } catch (e) { errors.push(`${at()} : ${e.message}`); continue; }
    const source = tables.find((s) => [s.name, s.logicalName, s.entitySet].some((n) => same(n, data.table)));
    if (!source) {
      errors.push(tr`${at()} : table ${data.table} absente de l'app (tables Dataverse : ${tables.map((s) => s.name).join(', ') || 'aucune'})`);
      continue;
    }
    const lines = data.format === 'yaml' ? yamlLines(file) : [];
    const rows = loaded.get(source.name) ?? [];
    loaded.set(source.name, rows);
    data.records.forEach((record, i) => {
      const where = at(record.line ?? lines[i]);
      const row = {};
      const lookups = [];
      if (record.id !== undefined) row[source.primaryKey] = record.id;
      for (const [key, raw] of Object.entries(record.values)) {
        const column = findColumn(source, key);
        const fail = (message) => { errors.push(`${where} : ${key} : ${message}`); };
        if (!column) { fail(tr`colonne inconnue de ${source.name}`); continue; }
        if (raw === null) { row[column.name] = null; continue; }
        if (column.type === 'Lookup') { lookups.push({ column, ref: raw, where: `${where} : ${key}` }); continue; }
        const value = convert(column, raw, dataSources, fail);
        if (value !== undefined) row[column.name] = value;
      }
      const id = row[source.primaryKey];
      if (id !== undefined && (typeof id !== 'string' || !GUID.test(id))) errors.push(tr`${where} : ${source.primaryKey} : GUID attendu`);
      row[source.primaryKey] ??= randomUUID();
      rows.push({ row, lookups });
    });
  }

  // Lookups : GUID de la ligne visée, sinon valeur de son nom principal, ou { colonne: valeur } (comme pp data)
  for (const rows of loaded.values()) {
    for (const { row, lookups } of rows) {
      for (const { column, ref, where } of lookups) {
        const target = tables.find((s) => column.targets?.length === 1 && same(s.logicalName, column.targets[0]));
        if (!target) { errors.push(tr`${where} : table visée (${column.targets?.join(', ')}) absente de l'app ou lookup polymorphe`); continue; }
        const candidates = (loaded.get(target.name) ?? []).map((r) => r.row);
        const matches = candidates.filter((r) => matchesRef(r, ref, target));
        if (matches.length !== 1) {
          errors.push(tr`${where} : ${matches.length ? tr`plusieurs lignes` : tr`aucune ligne`} de ${target.name} pour ${JSON.stringify(ref)}`);
          continue;
        }
        row[column.name] = matches[0][target.primaryKey];
      }
    }
  }
  if (errors.length) throw new Error(tr`Données de test invalides :\n${errors.map((e) => `  ${e}`).join('\n')}`);
  return Object.fromEntries([...loaded].map(([name, rows]) => [name, rows.map((r) => r.row)]));
}

function matchesRef(row, ref, target) {
  const column = (key) => findColumn(target, key)?.name ?? key;
  if (ref && typeof ref === 'object') return Object.entries(ref).every(([k, v]) => String(row[column(k)]) === String(v));
  const text = String(ref);
  return GUID.test(text) ? same(row[target.primaryKey], text) : String(row[target.primaryName]) === text;
}

// Valeur brute (YAML ou cellule CSV) → valeur JSON du type de la colonne ; undefined (avec erreur) si invalide
function convert(column, raw, dataSources, fail) {
  const text = String(raw);
  switch (column.type) {
    case 'Text':
      return text;
    case 'Number': {
      const n = typeof raw === 'number' ? raw : Number(text.replace(',', '.'));
      return Number.isFinite(n) ? n : fail(tr`nombre attendu (${text})`);
    }
    case 'Boolean':
      if (typeof raw === 'boolean') return raw;
      return /^(true|false)$/i.test(text) ? /^true$/i.test(text) : fail(tr`booléen attendu (${text})`);
    case 'Date': case 'DateTime': {
      const value = raw instanceof Date ? raw.toISOString() : text.replace(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})(\.\d+)?$/, '$1T$2Z');
      if (Number.isNaN(Date.parse(value))) return fail(tr`date attendue (${text})`);
      return column.type === 'Date' ? value.slice(0, 10) : value;
    }
    case 'Guid':
      return GUID.test(text) ? text : fail(tr`GUID attendu (${text})`);
    case 'Choice':
      return option(column, raw, dataSources, fail);
    case 'Choices': {
      const values = Array.isArray(raw) ? raw : text.split(';').map((v) => v.trim()).filter(Boolean);
      const labels = values.map((v) => option(column, v, dataSources, fail));
      return labels.includes(undefined) ? undefined : labels;
    }
    default:
      return fail(tr`colonne de type ${column.type} non prise en charge dans les données de test`);
  }
}

// Choix : libellé, valeur Dataverse ; Oui/Non : aussi true / false
function option(column, raw, dataSources, fail) {
  const mapping = dataSources.optionValues?.[column.optionSet] ?? {};
  const text = String(raw);
  const labels = Object.values(mapping);
  const label = labels.find((l) => l === text) ?? labels.find((l) => same(l, text)) ?? mapping[text]
    ?? (/^(true|false)$/i.test(text) && dataSources.booleanOptionSets?.includes(column.optionSet) ? mapping[/^true$/i.test(text) ? '1' : '0'] : undefined);
  return label ?? fail(tr`choix inconnu « ${text} » (${labels.join(', ')})`);
}
