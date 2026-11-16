// Environnement → données : pp data pull (fichier data/<table>.yaml ou .csv) et pp data query (affichage)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isMap, isSeq, parseDocument, visit } from 'yaml';
import { stringifyCsv } from './csv.mjs';
import { findColumn, optionLabel, singleKey, SUPPORTED, tableCache } from './data.mjs';
import { naming } from './tables.mjs';
import { tr } from './i18n.mjs';

const FORMATTED = 'OData.Community.Display.V1.FormattedValue';

// Colonnes par défaut : nom principal et colonnes personnalisées modifiables (ni système, ni formule, ni calculée),
// celles du publisher de la solution s'il y en a (une table standard porte aussi les colonnes d'autres solutions)
function defaultColumns(table, ctx) {
  const writable = (c) => (c.create || c.update) && !c.generated && !c.polymorphic && SUPPORTED.has(c.type);
  const custom = [...table.columns.values()].filter((c) => c.custom && c.logicalName !== table.primaryName && writable(c));
  const ours = custom.filter((c) => naming(ctx.prefix).ours(c.logicalName));
  return [table.columns.get(table.primaryName), ...(ours.length ? ours : custom)];
}

// Enregistrements d'une table : { table, columns, rows, more }. Lookups relus avec la valeur qui désigne leur cible
// (clé alternative d'une colonne, sinon nom principal), comme les attend pp data push. skipped : lookups écartés.
export async function readRecords(dv, ctx, name, { filter, top, columns: names } = {}) {
  const tables = tableCache(dv, ctx);
  const table = await tables.find(name);
  if (!table) throw new Error(tr`Table '${name}' introuvable dans l'environnement.`);
  let columns = names
    ? names.map((n) => findColumn(table, n, ctx) ?? (() => { throw new Error(tr`Colonne '${n}' inconnue dans ${table.logicalName}.`); })())
    : defaultColumns(table, ctx);

  // Lookup vers une table absente de l'environnement : erreur si la colonne est demandée, sinon colonne écartée
  const lookups = new Map();
  const skipped = [];
  for (const column of columns.filter((c) => c.type === 'Lookup' && c.target)) {
    const target = await tables.load(column.target);
    if (!target) {
      if (names) throw new Error(tr`Colonne '${column.logicalName}' : table visée '${column.target}' introuvable dans l'environnement.`);
      skipped.push(column);
      continue;
    }
    lookups.set(column, target.columns.get(singleKey(target) ?? target.primaryName).logicalName);
  }
  columns = columns.filter((c) => !skipped.includes(c));
  const select = [table.primaryId, ...columns.filter((c) => c.type !== 'Lookup').map((c) => c.logicalName), ...[...lookups.keys()].map((c) => `_${c.logicalName}_value`)];
  const expand = [...lookups].map(([c, field]) => `${c.navigation}($select=${field})`);
  let path = `${table.entitySet}?$select=${[...new Set(select)].join(',')}`;
  if (expand.length) path += `&$expand=${expand.join(',')}`;
  if (filter) path += `&$filter=${encodeURIComponent(filter)}`;
  const max = top ? Number(top) + 1 : Infinity;
  const rows = await dv.getAll(path, { headers: { Prefer: `odata.include-annotations="${FORMATTED}"` }, max });
  const more = rows.length > (top ?? Infinity);
  return { table, columns, lookups, skipped, rows: more ? rows.slice(0, Number(top)) : rows, more };
}

// Valeur relue → valeur écrite dans le fichier (libellés pour les choix, valeur de la cible pour les lookups)
function fileValue(column, row, lookups, ctx) {
  if (column.type === 'Lookup') return row[column.navigation]?.[lookups.get(column)] ?? null;
  const value = row[column.logicalName];
  if (value === null || value === undefined) return null;
  const label = (v) => optionLabel(column.options.find((o) => o.value === v) ?? { value: v, labels: [] }, ctx);
  switch (column.type) {
    case 'DateTime': return column.dateOnly ? String(value).slice(0, 10) : value;
    case 'Picklist': case 'Status': case 'State': return label(value);
    case 'MultiSelectPicklist': return String(value).split(',').map((v) => label(Number(v)));
    default: return value;
  }
}

// Nom écrit dans le fichier : sans préfixe pour ce qui vient du publisher de la solution (comme tables/*.yaml)
const fileName = (schemaName, logicalName, ctx) => (naming(ctx.prefix).ours(logicalName) ? naming(ctx.prefix).bare(schemaName) : logicalName);

export function pullFile(project, ctx, { table, columns, lookups, rows }, { csv }) {
  const name = fileName(table.schemaName, table.logicalName, ctx);
  const yamlFile = join(project.paths.data, `${name}.yaml`);
  // Un export natif garde son nom (jeu d'entités : pptst_projets.csv)
  const csvFile = [table.entitySet, name].map((n) => join(project.paths.data, `${n}.csv`)).find(existsSync) ?? join(project.paths.data, `${name}.csv`);
  mkdirSync(project.paths.data, { recursive: true });

  if (csv || (existsSync(csvFile) && !existsSync(yamlFile))) {
    // Comme l'export natif : clé primaire en première colonne, noms logiques, choix en valeurs, booléens True / False,
    // dates-heures en UTC au format 2026-12-15 16:00:00.0000000. Lookups par la valeur qui désigne leur cible (l'export écrit le GUID).
    const header = [table.primaryId, ...columns.map((c) => c.logicalName)];
    const cells = (column, row) => {
      const value = column.type === 'Lookup' ? fileValue(column, row, lookups, ctx) : row[column.logicalName];
      if (value === null || value === undefined) return '';
      if (column.type === 'Boolean') return value ? 'True' : 'False';
      if (column.type === 'MultiSelectPicklist') return String(value).split(',').join(';');
      if (column.type === 'DateTime') return column.dateOnly ? String(value).slice(0, 10) : new Date(value).toISOString().replace('T', ' ').replace(/Z$/, '0000');
      return String(value);
    };
    writeFileSync(csvFile, stringifyCsv(header, rows.map((row) => [row[table.primaryId], ...columns.map((c) => cells(c, row))])));
    return csvFile;
  }

  const records = rows.map((row) => Object.fromEntries(columns
    .map((c) => [fileName(c.schemaName, c.logicalName, ctx), fileValue(c, row, lookups, ctx)])
    .filter(([, v]) => v !== null)));
  // YAML existant : en-tête (Table, Key, commentaires) gardé, Records remplacé
  const doc = parseDocument(existsSync(yamlFile) ? readFileSync(yamlFile, 'utf8') : '');
  if (!isMap(doc.contents)) doc.contents = doc.createNode({});
  doc.set('Records', doc.createNode(records));
  visit(doc.get('Records', true), { Seq: (_, node, path) => { if (path.length > 2 && isSeq(node)) node.flow = true; } });
  writeFileSync(yamlFile, doc.toString({ lineWidth: 0, flowCollectionPadding: false }));
  return yamlFile;
}

// Tableau pour le terminal : valeurs mises en forme par Dataverse (libellés, dates, montants)
export function formatTable({ columns, rows }) {
  const header = columns.map((c) => c.logicalName);
  const text = (column, row) => {
    const name = column.type === 'Lookup' ? `_${column.logicalName}_value` : column.logicalName;
    const value = row[`${name}@${FORMATTED}`] ?? row[name];
    return value === null || value === undefined ? '' : String(value).replace(/\s+/g, ' ');
  };
  const lines = rows.map((row) => columns.map((c) => text(c, row)));
  const widths = header.map((h, i) => Math.min(30, Math.max(h.length, ...lines.map((l) => l[i].length))));
  const cut = (s, w) => (s.length > w ? `${s.slice(0, w - 1)}…` : s.padEnd(w));
  return [header, widths.map((w) => '─'.repeat(w)), ...lines].map((l) => l.map((s, i) => cut(s, widths[i])).join('  ').trimEnd()).join('\n');
}
