// Données (data/*.yaml, data/*.csv) → plan comparé à l'environnement → upsert par la Web API.
// Création et mise à jour seulement : rien n'est jamais supprimé. Le sens inverse (pull, query) est dans data-pull.mjs.
import { randomUUID } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { parse } from 'yaml';
import { parseCsv } from './csv.mjs';
import { naming, quote } from './tables.mjs';

const CRM = 'Microsoft.Dynamics.CRM.';
export const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PARALLEL = 8;

// Fichiers en _ ignorés (ex. _exemple.yaml copié par pp init) : validés, jamais poussés.
// only : fichiers donnés en argument (pp data push data/Projet.yaml)
export function dataFiles(project, only = []) {
  if (only.length) return only.map((f) => resolve(f));
  const dir = project.paths.data;
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => /\.(ya?ml|csv)$/i.test(f) && !f.startsWith('_')).map((f) => join(dir, f));
}

// Contenu brut d'un fichier : { file, format, table, key, records: [{ values, id, manyToMany }] }
export function readDataFile(file) {
  const table = basename(file, extname(file));
  if (/\.csv$/i.test(file)) {
    const [header, ...rows] = parseCsv(readFileSync(file, 'utf8'));
    const names = header?.cells.map((c) => c.trim()) ?? [];
    const records = rows.map((row) => ({
      line: row.line,
      // Cellule vide : colonne non touchée ; `null` : colonne vidée
      values: Object.fromEntries(names.map((n, i) => [n, row.cells[i] ?? '']).filter(([, v]) => v !== '').map(([n, v]) => [n, v === 'null' ? null : v])),
    }));
    return { file, format: 'csv', table, columns: names, records };
  }
  const data = parse(readFileSync(file, 'utf8')) ?? {};
  const records = (data.Records ?? []).map(({ Id, ManyToMany, ...values }) => ({ id: Id, manyToMany: ManyToMany, values }));
  return { file, format: 'yaml', table: data.Table ?? table, key: data.Key && [data.Key].flat(), records };
}

// --- Métadonnées ---

const entityPath = (logicalName) => `EntityDefinitions(LogicalName=${quote(logicalName)})`;
const OPTION_TYPES = ['Picklist', 'MultiSelectPicklist', 'Boolean', 'Status', 'State'];

const labelsOf = (label) => (label?.LocalizedLabels ?? []).map((l) => ({ text: l.Label, language: l.LanguageCode }));

// Définition d'une table utile aux données : colonnes (type, écriture possible, options, lookups), clés, relations N:N
async function readTable(dv, logicalName) {
  const found = await dv.find(`${entityPath(logicalName)}?$select=LogicalName,SchemaName,EntitySetName,PrimaryIdAttribute,PrimaryNameAttribute`
    + '&$expand=Attributes($select=LogicalName,SchemaName,AttributeTypeName,IsValidForCreate,IsValidForUpdate,IsCustomAttribute,AttributeOf)'
    + ',Keys($select=KeyAttributes,EntityKeyIndexStatus)'
    + ',ManyToOneRelationships($select=ReferencingAttribute,ReferencedEntity,ReferencingEntityNavigationPropertyName)'
    + ',ManyToManyRelationships($select=SchemaName,Entity1LogicalName,Entity2LogicalName,Entity1NavigationPropertyName,Entity2NavigationPropertyName)');
  if (!found) return undefined;

  const columns = new Map(found.Attributes.map((a) => [a.LogicalName, {
    logicalName: a.LogicalName,
    schemaName: a.SchemaName,
    type: a.AttributeTypeName?.Value?.replace(/Type$/, ''),
    create: a.IsValidForCreate,
    update: a.IsValidForUpdate,
    custom: a.IsCustomAttribute,
    generated: !!a.AttributeOf,
  }]));
  for (const type of OPTION_TYPES) {
    for (const a of (await dv.get(`${entityPath(logicalName)}/Attributes/${CRM}${type}AttributeMetadata?$select=LogicalName&$expand=OptionSet`)).value) {
      const column = columns.get(a.LogicalName);
      if (type === 'Boolean') column.options = [[1, a.OptionSet.TrueOption], [0, a.OptionSet.FalseOption]].map(([value, o]) => ({ value, labels: labelsOf(o.Label) }));
      else column.options = a.OptionSet.Options.map((o) => ({ value: o.Value, labels: labelsOf(o.Label) }));
    }
  }
  for (const a of (await dv.get(`${entityPath(logicalName)}/Attributes/${CRM}DateTimeAttributeMetadata?$select=LogicalName,DateTimeBehavior,Format`)).value) {
    columns.get(a.LogicalName).dateOnly = a.DateTimeBehavior?.Value === 'DateOnly' || a.Format === 'DateOnly';
  }
  // Lookup simple : une seule relation. Plusieurs (client, propriétaire, regarding) : polymorphe, non géré
  for (const [attribute, list] of Map.groupBy(found.ManyToOneRelationships, (r) => r.ReferencingAttribute)) {
    const column = columns.get(attribute);
    if (!column) continue;
    if (list.length === 1 && column.type === 'Lookup') {
      column.target = list[0].ReferencedEntity;
      column.navigation = list[0].ReferencingEntityNavigationPropertyName;
    } else column.polymorphic = true;
  }
  return {
    logicalName: found.LogicalName,
    schemaName: found.SchemaName,
    entitySet: found.EntitySetName,
    primaryId: found.PrimaryIdAttribute,
    primaryName: found.PrimaryNameAttribute,
    columns,
    keys: found.Keys.map((k) => ({ attributes: k.KeyAttributes, active: k.EntityKeyIndexStatus === 'Active' })),
    manyToMany: found.ManyToManyRelationships,
  };
}

// Tables lues une seule fois. Un nom est d'abord cherché tel quel, puis avec le préfixe du publisher
// (`Projet` → pptst_projet), comme dans tables/*.yaml, puis comme nom de jeu d'entités (nom des fichiers de l'export natif).
export function tableCache(dv, ctx) {
  const { withPrefix } = naming(ctx.prefix);
  const byLogical = new Map();
  const load = (logicalName) => {
    if (!byLogical.has(logicalName)) byLogical.set(logicalName, readTable(dv, logicalName));
    return byLogical.get(logicalName);
  };
  return {
    load,
    async find(name) {
      for (const candidate of new Set([name.toLowerCase(), withPrefix(name).toLowerCase()])) {
        const table = await load(candidate);
        if (table) return table;
      }
      const [bySet] = (await dv.get(`EntityDefinitions?$select=LogicalName&$filter=EntitySetName eq ${quote(name.toLowerCase())}`)).value;
      return bySet && load(bySet.LogicalName);
    },
  };
}

// Colonne par son nom logique, son SchemaName ou son nom sans préfixe (`Code` → pptst_code)
export function findColumn(table, name, ctx) {
  const { withPrefix } = naming(ctx.prefix);
  return table.columns.get(name.toLowerCase()) ?? table.columns.get(withPrefix(name).toLowerCase());
}

// Identification par défaut : clé alternative si la table en a une seule, sinon le nom principal
export const defaultKey = (table) => (table.keys.length === 1 ? table.keys[0].attributes : [table.primaryName]);

// Clé d'une seule colonne, pour désigner une cible de lookup par une valeur simple (CSV, export natif)
export const singleKey = (table) => table.keys.find((k) => k.attributes.length === 1)?.attributes[0];

// Libellé d'une option dans la langue de base
export const optionLabel = (option, ctx) => (option.labels.find((l) => l.language === ctx.language) ?? option.labels[0])?.text ?? String(option.value);

// --- Valeurs ---

export const SUPPORTED = new Set(['String', 'Memo', 'Integer', 'BigInt', 'Decimal', 'Double', 'Money', 'DateTime', 'Boolean', 'Picklist', 'MultiSelectPicklist', 'Status', 'State', 'Lookup', 'Uniqueidentifier']);

function optionValue(column, raw) {
  if (typeof raw === 'number' || /^-?\d+$/.test(String(raw).trim())) {
    const value = Number(raw);
    if (column.options.some((o) => o.value === value)) return value;
    throw new Error(`valeur ${value} absente des options de ${column.logicalName}`);
  }
  const text = String(raw).trim().toLowerCase();
  const option = column.options.find((o) => o.labels.some((l) => l.text?.toLowerCase() === text));
  if (!option) throw new Error(`option '${raw}' inconnue (${column.options.map((o) => o.labels[0]?.text).join(', ')})`);
  return option.value;
}

function number(raw, integer) {
  // Virgule décimale d'un CSV écrit par Excel en français
  const value = typeof raw === 'number' ? raw : Number(String(raw).trim().replace(/^(-?\d+),(\d+)$/, '$1.$2'));
  if (Number.isNaN(value) || (integer && !Number.isInteger(value))) throw new Error(`nombre${integer ? ' entier' : ''} attendu : '${raw}'`);
  return value;
}

// Date ISO, ou format de l'export natif (2026-12-15 16:00:00.0000000). Sans fuseau, l'heure est en UTC.
// Colonne DateOnly : date seule (AAAA-MM-JJ).
function dateValue(column, raw) {
  const text = String(raw).trim().replace(/^(\d{4}-\d{2}-\d{2}) (\d)/, '$1T$2').replace(/(\.\d{3})\d+/, '$1');
  if (column.dateOnly) {
    if (!/^\d{4}-\d{2}-\d{2}/.test(text)) throw new Error(`date AAAA-MM-JJ attendue : '${raw}'`);
    return text.slice(0, 10);
  }
  const zoned = /^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T00:00:00Z` : /(Z|[+-]\d{2}:?\d{2})$/.test(text) ? text : `${text}Z`;
  const date = new Date(zoned);
  if (!/^\d{4}-\d{2}-\d{2}/.test(text) || Number.isNaN(date.getTime())) throw new Error(`date ISO attendue : '${raw}'`);
  return date.toISOString().replace('.000Z', 'Z');
}

// Valeur du fichier → valeur de la Web API (les lookups sont résolus à part)
export function apiValue(column, raw) {
  if (raw === null) return null;
  switch (column.type) {
    case 'String': case 'Memo': return String(raw);
    case 'Integer': case 'BigInt': return number(raw, true);
    case 'Decimal': case 'Double': case 'Money': return number(raw, false);
    case 'DateTime': return dateValue(column, raw);
    case 'Boolean': {
      const text = String(raw).trim().toLowerCase();
      if (raw === true || text === 'true' || text === '1') return true;
      if (raw === false || text === 'false' || text === '0') return false;
      return optionValue(column, raw) === 1;
    }
    case 'Picklist': case 'Status': case 'State': return optionValue(column, raw);
    case 'MultiSelectPicklist': {
      const list = Array.isArray(raw) ? raw : String(raw).split(';');
      return list.map((v) => optionValue(column, v)).sort((a, b) => a - b).join(',');
    }
    case 'Uniqueidentifier':
      if (!GUID.test(String(raw))) throw new Error(`GUID attendu : '${raw}'`);
      return String(raw).toLowerCase();
    default: throw new Error(`type ${column.type} non géré`);
  }
}

// Comparaison avec la valeur relue dans l'environnement
function sameValue(column, want, have) {
  if (want === null || have === null || have === undefined) return (want ?? null) === (have ?? null);
  if (column.type === 'DateTime') return column.dateOnly ? want === String(have).slice(0, 10) : new Date(want).getTime() === new Date(have).getTime();
  if (column.type === 'MultiSelectPicklist') return want === String(have).split(',').map(Number).sort((a, b) => a - b).join(',');
  if (column.type === 'Uniqueidentifier') return want === String(have).toLowerCase();
  return want === have;
}

// Valeur d'une colonne de clé, pour comparer des enregistrements entre eux (casse ignorée, comme Dataverse)
const keyText = (value) => (value === null || value === undefined ? '' : String(value).toLowerCase());

// Littéral OData d'une valeur de la Web API
function literal(column, value) {
  if (value === null) return 'null';
  if (typeof value === 'string' && !['Uniqueidentifier', 'DateTime', 'Lookup'].includes(column.type)) return quote(value);
  return String(value);
}

// Propriété relue ou filtrée : _<colonne>_value pour un lookup
const readName = (column) => (column.type === 'Lookup' ? `_${column.logicalName}_value` : column.logicalName);

const FORMATTED = 'OData.Community.Display.V1.FormattedValue';
const show = (v) => (v === null || v === undefined ? '∅' : typeof v === 'string' ? `"${v}"` : String(v));

// Valeur affichée dans le plan : libellés pour les choix
function display(column, value, ctx) {
  if (!column.options || value === null || value === undefined) return show(value);
  const label = (v) => { const option = column.options.find((o) => o.value === Number(v)); return option ? optionLabel(option, ctx) : v; };
  if (column.type === 'Boolean') return label(value ? 1 : 0);
  return String(value).split(',').map(label).join(', ');
}
const targetText = (raw) => (raw === null ? '∅' : typeof raw === 'object' ? Object.values(raw).join(' / ') : String(raw));

async function parallel(items, run) {
  const queue = [...items];
  let failure;
  const worker = async () => {
    while (queue.length && !failure) {
      const item = queue.shift();
      try {
        await run(item);
      } catch (e) {
        failure ??= e;
      }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  if (failure) throw failure;
}

// Enregistrements d'une table qui vérifient l'un des filtres (par paquets, pour rester sous la limite d'URL)
async function queryByFilters(dv, table, filters, select) {
  const rows = [];
  for (let i = 0; i < filters.length; i += 20) {
    const filter = filters.slice(i, i + 20).map((f) => `(${f})`).join(' or ');
    rows.push(...await dv.getAll(`${table.entitySet}?$select=${[...new Set([table.primaryId, ...select])].join(',')}&$filter=${encodeURIComponent(filter)}`,
      { headers: { Prefer: `odata.include-annotations="${FORMATTED}"` } }));
  }
  return rows;
}

// --- Plan ---

// Fichiers résolus : table, colonnes et valeurs converties, clé. Les erreurs sont collectées, pas levées.
async function resolveFiles(files, tables, ctx, report) {
  const units = [];
  for (const data of files) {
    const table = await tables.find(data.table);
    if (!table) {
      report.error(data.file, `table '${data.table}' introuvable dans l'environnement`);
      continue;
    }

    // Colonnes d'un CSV exporté par le maker non modifiables (createdon…) ou non gérées (ownerid…) : ignorées
    const ignored = new Set();
    if (data.format === 'csv') {
      for (const name of data.columns) {
        const column = findColumn(table, name, ctx);
        const unsupported = column && (column.polymorphic || column.generated || !SUPPORTED.has(column.type));
        if (column && column.logicalName !== table.primaryId && (unsupported || (!column.create && !column.update))) ignored.add(name);
      }
      if (ignored.size) report.warning(data.file, `colonnes non modifiables ou non gérées ignorées : ${[...ignored].join(', ')}`);
    }

    const keyNames = data.key ?? defaultKey(table);
    const key = keyNames.map((name) => findColumn(table, name, ctx));
    if (key.some((c) => !c)) {
      report.error(data.file, `Key : colonne inconnue (${keyNames.filter((_, i) => !key[i]).join(', ')})`);
      continue;
    }
    const unit = { file: data.file, format: data.format, meta: table, key, records: [] };

    data.records.forEach((record, index) => {
      const keyRaw = key.map((c) => Object.entries(record.values).find(([n]) => findColumn(table, n, ctx) === c)?.[1]).filter((v) => v !== undefined && v !== null);
      const label = record.id ?? (keyRaw.length ? keyRaw.map((v) => (typeof v === 'object' ? Object.values(v).join(' / ') : v)).join(' / ') : `#${index + 1}`);
      const where = data.format === 'csv' ? `ligne ${record.line}` : `enregistrement ${label}`;
      const fail = (message) => report.error(data.file, `${where} : ${message}`);
      const resolved = { label, id: record.id?.toLowerCase(), values: new Map(), lookups: new Map(), manyToMany: record.manyToMany };
      if (record.id !== undefined && !GUID.test(record.id)) fail('Id : GUID attendu');

      for (const [name, raw] of Object.entries(record.values)) {
        if (ignored.has(name)) continue;
        const column = findColumn(table, name, ctx);
        if (!column) {
          fail(`colonne '${name}' inconnue dans ${table.logicalName}`);
          continue;
        }
        if (column.logicalName === table.primaryId) {
          if (raw === null || !GUID.test(String(raw))) fail(`${name} : GUID attendu`);
          else resolved.id = String(raw).toLowerCase();
          continue;
        }
        if (column.polymorphic || column.generated || !SUPPORTED.has(column.type)) {
          fail(`colonne '${name}' : type ${column.polymorphic ? 'lookup polymorphe' : column.type} non géré`);
          continue;
        }
        if (!column.create && !column.update) {
          fail(`colonne '${name}' non modifiable (système, formule ou calculée)`);
          continue;
        }
        if (column.type === 'Lookup') {
          resolved.lookups.set(column, raw);
          continue;
        }
        try {
          resolved.values.set(column, apiValue(column, raw));
        } catch (e) {
          fail(`${name} : ${e.message}`);
        }
      }
      if (!resolved.id) {
        const missing = key.filter((c) => !resolved.values.has(c) && !resolved.lookups.has(c));
        if (missing.length) fail(`colonne de clé absente : ${missing.map((c) => c.logicalName).join(', ')}`);
      }
      unit.records.push(resolved);
    });
    units.push(unit);
  }
  return units;
}

// Désignation d'une cible de lookup ou de relation N:N → { target, id } ou { target, columns: Map<colonne, valeur> }
async function lookupRef(target, raw, ctx) {
  if (typeof raw === 'string' && GUID.test(raw)) return { target, id: raw.toLowerCase() };
  if (raw !== null && typeof raw === 'object' && !Array.isArray(raw)) {
    const columns = new Map();
    for (const [name, value] of Object.entries(raw)) {
      const column = findColumn(target, name, ctx);
      if (!column) throw new Error(`colonne '${name}' inconnue dans ${target.logicalName}`);
      if (column.type === 'Lookup') throw new Error(`colonne '${name}' : une cible ne se désigne pas par un lookup`);
      columns.set(column, apiValue(column, value));
    }
    return { target, columns };
  }
  // Valeur simple : clé alternative d'une colonne, sinon nom principal (comme l'import natif)
  const column = target.columns.get(singleKey(target) ?? target.primaryName);
  return { target, columns: new Map([[column, apiValue(column, raw)]]) };
}

const refText = (ref) => ref.id ?? [...ref.columns.values()].join(' / ');

// destructive : enregistrements des tables visées absents des fichiers supprimés, associations N:N absentes retirées
export async function plan(dv, files, ctx, { destructive = false } = {}) {
  const errors = [];
  const warnings = [];
  const report = {
    error: (file, message) => errors.push({ file, message }),
    warning: (file, message) => warnings.push({ file, message }),
  };
  const tables = tableCache(dv, ctx);
  const units = await resolveFiles(files, tables, ctx, report);

  // Cible d'un lookup : d'abord un enregistrement des fichiers (créé ou retrouvé par ce push), sinon l'environnement
  const queries = new Map();
  async function resolveRef(ref) {
    if (ref.id) return ref.id;
    const matches = (r) => [...ref.columns].every(([c, v]) => r.values.has(c) && keyText(r.values.get(c)) === keyText(v));
    const found = units.filter((u) => u.meta.logicalName === ref.target.logicalName).flatMap((u) => u.records).filter(matches);
    // Un même enregistrement peut figurer dans deux fichiers (YAML et export CSV) : un seul s'il a été retrouvé dans l'environnement
    const candidates = found.filter((r, i) => !r.current || found.findIndex((o) => o.current && o.id === r.id) === i);
    if (candidates.length > 1) throw new Error(`plusieurs enregistrements ${ref.target.logicalName} '${refText(ref)}' dans les fichiers`);
    if (candidates.length === 1) {
      if (!candidates[0].located) throw new Error(`${ref.target.logicalName} '${refText(ref)}' : sa clé contient un lookup, le désigner par son Id`);
      return candidates[0].id;
    }
    const filter = [...ref.columns].map(([c, v]) => `${readName(c)} eq ${literal(c, v)}`).join(' and ');
    const id = `${ref.target.logicalName}|${filter}`;
    if (!queries.has(id)) queries.set(id, dv.getAll(`${ref.target.entitySet}?$select=${ref.target.primaryId}&$filter=${encodeURIComponent(filter)}&$top=2`));
    const rows = await queries.get(id);
    if (!rows.length) throw new Error(`${ref.target.logicalName} '${refText(ref)}' introuvable`);
    if (rows.length > 1) throw new Error(`plusieurs ${ref.target.logicalName} '${refText(ref)}' : donner une clé`);
    return rows[0][ref.target.primaryId];
  }
  async function resolveLookup(unit, record, column) {
    const raw = record.lookups.get(column);
    try {
      record.lookupIds.set(column, raw === null ? null : await resolveRef(await lookupRef(await tables.load(column.target), raw, ctx)));
    } catch (e) {
      // Échec marqué : pas de nouvelle tentative (ni d'erreur en double), colonne laissée de côté
      record.lookupIds.set(column, undefined);
      report.error(unit.file, `enregistrement ${record.label} : ${column.logicalName} : ${e.message}`);
    }
  }

  // 1. Enregistrements existants, par Id ou par la clé. Les tables dont la clé contient un lookup passent après
  // les autres : ce lookup peut viser un enregistrement des fichiers, qui doit être retrouvé avant.
  const hasKeyLookup = (u) => u.key.some((c) => c.type === 'Lookup');
  for (const unit of [...units.filter((u) => !hasKeyLookup(u)), ...units.filter(hasKeyLookup)]) {
    const { meta, key } = unit;
    unit.select = [...new Set([...key, ...unit.records.flatMap((r) => [...r.values.keys(), ...r.lookups.keys()])].map(readName))];
    for (const record of unit.records) {
      record.lookupIds = new Map();
      for (const column of key.filter((c) => c.type === 'Lookup' && record.lookups.has(c))) await resolveLookup(unit, record, column);
    }
    const keyValue = (record, column) => (column.type === 'Lookup' ? record.lookupIds.get(column) : record.values.get(column));
    const byId = unit.records.filter((r) => r.id);
    const byKey = unit.records.filter((r) => !r.id && key.every((c) => keyValue(r, c) !== undefined));
    const rows = [
      ...await queryByFilters(dv, meta, byId.map((r) => `${meta.primaryId} eq ${r.id}`), unit.select),
      ...await queryByFilters(dv, meta, byKey.map((r) => key.map((c) => `${readName(c)} eq ${literal(c, keyValue(r, c))}`).join(' and ')), unit.select),
    ];
    for (const record of byId) record.current = rows.find((row) => row[meta.primaryId] === record.id);
    for (const record of byKey) {
      const found = rows.filter((row) => key.every((c) => keyText(row[readName(c)]) === keyText(keyValue(record, c))));
      if (found.length > 1) report.error(unit.file, `enregistrement ${record.label} : ${found.length} enregistrements ont cette clé dans l'environnement (donner une clé unique)`);
      record.current = found[0];
    }
    // Nouvel enregistrement : GUID fixé dès le plan, pour que les lookups vers lui soient connus
    const seen = new Map();
    for (const record of unit.records) {
      const identity = record.id ?? (key.every((c) => keyValue(record, c) !== undefined) ? key.map((c) => keyText(keyValue(record, c))).join('|') : undefined);
      if (identity !== undefined && seen.has(identity)) report.error(unit.file, `enregistrement ${record.label} en double (même clé que ${seen.get(identity)})`);
      seen.set(identity, record.label);
      record.id = record.current?.[meta.primaryId] ?? record.id ?? randomUUID();
      record.located = true;
    }
  }

  // 2. Autres lookups, relations N:N (seulement les associations absentes)
  for (const unit of units) {
    for (const record of unit.records) {
      for (const column of record.lookups.keys()) if (!record.lookupIds.has(column)) await resolveLookup(unit, record, column);
      record.associations = [];
      record.dissociations = [];
      for (const [name, list] of Object.entries(record.manyToMany ?? {})) {
        try {
          const relation = await findManyToMany(unit.meta, name, tables, ctx);
          // Associations actuelles : id → nom principal (affiché si l'association est retirée)
          const { primaryId, primaryName } = relation.target;
          const existing = record.current
            ? new Map((await dv.getAll(`${unit.meta.entitySet}(${record.id})/${relation.navigation}?$select=${primaryId},${primaryName}`)).map((r) => [r[primaryId], r[primaryName]]))
            : new Map();
          const wanted = new Set();
          for (const raw of [list].flat()) {
            const ref = await lookupRef(relation.target, raw, ctx);
            const id = await resolveRef(ref);
            wanted.add(id);
            if (!existing.has(id)) record.associations.push({ relation, ref, id });
          }
          // Mode destructif : associations de la relation absentes du fichier retirées
          if (destructive) for (const [id, name] of existing) if (!wanted.has(id)) record.dissociations.push({ relation, id, name: name ?? id });
        } catch (e) {
          report.error(unit.file, `enregistrement ${record.label} : ManyToMany ${name} : ${e.message}`);
        }
      }
    }
  }

  // 3. Écarts et étapes, dans l'ordre des lookups
  const order = sortByLookups(units);
  const position = new Map(order.map((u, i) => [u.meta.logicalName, i]));
  const isNew = new Set(units.flatMap((u) => u.records).filter((r) => !r.current).map((r) => r.id));
  const phases = order.map(() => []);
  const deferred = [];
  const relations = [];
  const removals = [];
  const summary = [];

  for (const unit of order) {
    const { meta } = unit;
    const lines = [];
    const skipped = new Set();
    let unchanged = 0;
    for (const record of unit.records) {
      const creating = !record.current;
      const path = `${meta.entitySet}(${record.id})`;
      const body = {};
      const later = {};
      const changes = [];
      for (const [column, value] of record.values) {
        const current = record.current?.[column.logicalName];
        if (!creating && sameValue(column, value, current)) continue;
        if (creating ? !column.create : !column.update) {
          // CSV exporté : statecode, statuscode… ne s'écrivent qu'après la création
          if (unit.format === 'csv' && creating) {
            skipped.add(column.logicalName);
            continue;
          }
          report.error(unit.file, `enregistrement ${record.label} : colonne ${column.logicalName} non modifiable à la ${creating ? 'création' : 'mise à jour'}`);
          continue;
        }
        body[column.logicalName] = value;
        changes.push(creating ? column.logicalName : `${column.logicalName} : ${display(column, current, ctx)} → ${display(column, value, ctx)}`);
      }
      for (const [column, id] of record.lookupIds) {
        if (id === undefined) continue;
        const current = record.current?.[readName(column)] ?? null;
        if (creating ? id === null : current === id) continue;
        // Cible créée par ce push mais écrite après (cycle, même table) : lookup posé en seconde passe
        const after = isNew.has(id) && (position.get(column.target) ?? -1) >= position.get(meta.logicalName);
        if (id === null) later[column.navigation] = null;
        else (after ? later : body)[`${column.navigation}@odata.bind`] = `/${(await tables.load(column.target)).entitySet}(${id})`;
        const currentText = current === null ? '∅' : record.current[`${readName(column)}@${FORMATTED}`] ?? current;
        changes.push(creating ? column.logicalName : `${column.logicalName} : ${currentText} → ${targetText(record.lookups.get(column))}`);
      }

      if (changes.length) {
        lines.push({ op: creating ? '+' : '~', label: record.label, detail: changes.join(creating ? ', ' : ' ; ') });
        if (creating || Object.keys(body).length) {
          phases[position.get(meta.logicalName)].push({
            label: `${meta.logicalName} ${record.label}`,
            // If-None-Match : création seulement, If-Match : mise à jour seulement (pas de recréation d'un enregistrement supprimé entre-temps)
            run: (d) => d.patch(path, body, { headers: creating ? { 'If-None-Match': '*' } : { 'If-Match': '*' } }),
          });
        }
        for (const [property, value] of Object.entries(later)) {
          deferred.push({
            label: `${meta.logicalName} ${record.label} : ${property.replace('@odata.bind', '')}`,
            run: (d) => (value === null ? d.delete(`${path}/${property}/$ref`) : d.patch(path, { [property]: value }, { headers: { 'If-Match': '*' } })),
          });
        }
      }
      for (const { relation, ref, id } of record.associations) {
        lines.push({ op: '+', label: record.label, detail: `N:N ${relation.schemaName} → ${refText(ref)}` });
        relations.push({
          label: `${meta.logicalName} ${record.label} ↔ ${relation.target.logicalName} ${refText(ref)}`,
          run: (d) => d.post(`${path}/${relation.navigation}/$ref`, { '@odata.id': `${d.base}${relation.target.entitySet}(${id})` }),
        });
      }
      for (const { relation, id, name } of record.dissociations) {
        lines.push({ op: '-', label: record.label, detail: `N:N ${relation.schemaName} → ${name}` });
        relations.push({
          label: `${meta.logicalName} ${record.label} ↮ ${relation.target.logicalName} ${name}`,
          run: (d) => d.delete(`${path}/${relation.navigation}(${id})/$ref`),
        });
      }
      if (!changes.length && !record.associations.length && !record.dissociations.length) unchanged++;
    }
    // Mode destructif : le reste de la table est supprimé, une fois par table (même répartie sur plusieurs fichiers)
    if (destructive && order.find((u) => u.meta.logicalName === meta.logicalName) === unit) {
      const kept = new Set(units.filter((u) => u.meta.logicalName === meta.logicalName).flatMap((u) => u.records).map((r) => r.id));
      const rows = await dv.getAll(`${meta.entitySet}?$select=${[...new Set([meta.primaryId, ...unit.key.map(readName)])].join(',')}`,
        { headers: { Prefer: `odata.include-annotations="${FORMATTED}"` } });
      for (const row of rows.filter((r) => !kept.has(r[meta.primaryId]))) {
        const label = unit.key.map((c) => row[`${readName(c)}@${FORMATTED}`] ?? row[readName(c)] ?? '∅').join(' / ');
        lines.push({ op: '-', label, detail: row[meta.primaryId] });
        removals.push({
          position: position.get(meta.logicalName),
          label: `${meta.logicalName} ${label}`,
          // Déjà supprimé par la cascade d'une suppression précédente : rien à faire
          run: (d) => d.delete(`${meta.entitySet}(${row[meta.primaryId]})`).catch((e) => { if (e.status !== 404) throw e; }),
        });
      }
    }
    if (skipped.size) report.warning(unit.file, `colonnes ignorées à la création (non modifiables à ce moment) : ${[...skipped].join(', ')}`);
    summary.push({ file: unit.file, table: meta.logicalName, lines, unchanged });
  }

  // Suppressions avant les écritures, tables qui référencent d'abord (ordre inverse des lookups)
  const deletions = Map.groupBy(removals, (r) => r.position);
  const removalPhases = [...deletions.keys()].sort((a, b) => b - a).map((p) => deletions.get(p));
  return { summary, phases: [...removalPhases, ...phases, deferred, relations].filter((p) => p.length), errors, warnings };
}

// Relation N:N d'une table, désignée par son SchemaName (avec ou sans préfixe) ou par la table cible
async function findManyToMany(table, name, tables, ctx) {
  const { withPrefix } = naming(ctx.prefix);
  const names = new Set([name.toLowerCase(), withPrefix(name).toLowerCase()]);
  let relation = table.manyToMany.find((r) => names.has(r.SchemaName.toLowerCase()));
  if (!relation) {
    const target = await tables.find(name);
    if (!target) throw new Error(`ni relation N:N ni table '${name}'`);
    const list = table.manyToMany.filter((r) => [r.Entity1LogicalName, r.Entity2LogicalName].includes(target.logicalName));
    if (!list.length) throw new Error(`aucune relation N:N entre ${table.logicalName} et ${target.logicalName}`);
    if (list.length > 1) throw new Error(`plusieurs relations N:N vers ${target.logicalName} (${list.map((r) => r.SchemaName).join(', ')}) : donner son SchemaName`);
    relation = list[0];
  }
  const first = relation.Entity1LogicalName === table.logicalName;
  return {
    schemaName: relation.SchemaName,
    target: await tables.load(first ? relation.Entity2LogicalName : relation.Entity1LogicalName),
    navigation: first ? relation.Entity1NavigationPropertyName : relation.Entity2NavigationPropertyName,
  };
}

// Tables triées d'après leurs lookups (cibles d'abord). Cycle : ordre des fichiers, lookups posés en seconde passe.
function sortByLookups(units) {
  const targets = (unit) => new Set(unit.records.flatMap((r) => [...r.lookups.keys()].map((c) => c.target)));
  const remaining = [...units];
  const done = [];
  while (remaining.length) {
    const names = new Set(remaining.map((u) => u.meta.logicalName));
    const next = remaining.find((u) => ![...targets(u)].some((t) => t !== u.meta.logicalName && names.has(t))) ?? remaining[0];
    done.push(next);
    remaining.splice(remaining.indexOf(next), 1);
  }
  return done;
}

// Écriture phase par phase (tables dans l'ordre des lookups, lookups différés, relations N:N), en parallèle dans une phase
export async function push(dv, phases, onStep) {
  for (const phase of phases) {
    await parallel(phase, async (step) => {
      try {
        await step.run(dv);
      } catch (e) {
        throw new Error(`${step.label} : ${e.message}`);
      }
      onStep(step);
    });
  }
}
