// Sources de données Dataverse d'une canvas app (References/DataSources.json du .msapr), générées comme Studio les écrit
// à l'ajout d'une table : entrée NativeCDSDataSourceInfo, une entrée OptionSetInfo par choix, une entrée ViewInfo.
// Format relevé sur une app réelle : voir docs/canvas.md. Réponses de la Web API v9.0 conservées telles quelles.
// Tables voulues : apps/<App>/datasources.yaml (Tables: [nom logique…]), synchronisées dans le .msapr par `pp apps sync`.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { styleText } from 'node:util';
import { parse } from 'yaml';
import { connect } from './dataverse.mjs';
import { readZipEntry, writeZipEntry } from './zip.mjs';
import { stripBom } from './fs.mjs';

export const DATASET = 'default.cds';

// Tables cibles que Studio n'expose pas en relation, en plus des tables privées (IsPrivate), relevées sur contact
const UNSUPPORTED = new Set(['activityparty', 'processstage', 'sla', 'slakpiinstance', 'socialactivity', 'socialprofile']);

// Suffixe du nom des vues (« Projets pp (Affichages) ») : libellé de Studio, qui suit sa langue
const VIEWS_LABEL = 'Affichages';

const OPTION_SETS = [
  ['PicklistOptionSetAttribute', 'PicklistAttributeMetadata'],
  ['MultiSelectPicklistOptionSetAttribute', 'MultiSelectPicklistAttributeMetadata'],
  ['StateOptionSetAttribute', 'StateAttributeMetadata'],
  ['StatusOptionSetAttribute', 'StatusAttributeMetadata'],
  ['BooleanOptionSetAttribute', 'BooleanAttributeMetadata'],
  ['EntityNameOptionSetAttribute', 'EntityNameAttributeMetadata'],
];

const TYPE_KEYS = {
  PicklistAttributeMetadata: 'PicklistType',
  MultiSelectPicklistAttributeMetadata: 'MultiSelectPicklistType',
  StateAttributeMetadata: 'StateType',
  StatusAttributeMetadata: 'StatusType',
  BooleanAttributeMetadata: 'BooleanType',
};

const ENTITY_SELECT = 'MetadataId,LogicalName,DisplayCollectionName,EntitySetName,Description,HasNotes,IsActivity,IsIntersect,IsManaged,'
  + 'TableType,IsPrivate,IsLogicalEntity,PrimaryIdAttribute,PrimaryNameAttribute,ObjectTypeCode,OwnershipType,Privileges,IsAvailableOffline,IsOfflineInMobileClient';

const label = (l) => l?.UserLocalizedLabel?.Label;

// Tables de l'environnement : nom logique → { name (DisplayCollectionName), private }, pour nommer et filtrer les relations
export async function entityCatalog(dv) {
  const { value } = await dv.get('EntityDefinitions?$select=LogicalName,DisplayCollectionName,IsPrivate');
  return new Map(value.map((e) => [e.LogicalName, { name: label(e.DisplayCollectionName) ?? e.LogicalName, private: e.IsPrivate }]));
}

// Réponses brutes de la Web API, une par clé de TableDefinition (requêtes de Studio, réponses identiques à l'octet près)
async function tableDefinition(dv, table) {
  const q = (s) => s.replace(/'/g, "''");
  const def = { TableName: table };
  def.EntityMetadata = await dv.getText(`EntityDefinitions(LogicalName='${q(table)}')?$select=${ENTITY_SELECT}`
    + '&$expand=Attributes,ManyToOneRelationships,OneToManyRelationships,ManyToManyRelationships');
  for (const [key, type] of OPTION_SETS) {
    def[key] = await dv.getText(`EntityDefinitions(LogicalName='${q(table)}')/Attributes/Microsoft.Dynamics.CRM.${type}`
      + '?$select=MetadataId,LogicalName,SchemaName,DisplayName&$expand=OptionSet');
  }
  def.Views = await dv.getText(`savedqueries?$select=savedqueryid,name,querytype&$filter=returnedtypecode eq '${q(table)}' and statecode eq 0`
    + " and (querytype eq 0 or querytype eq 1 or querytype eq 2 or querytype eq 64) and (queryapi eq null or queryapi eq '')");
  def.DefaultPublicView = await dv.getText(`savedqueries?$select=layoutxml&$filter=returnedtypecode eq '${q(table)}' and querytype eq 0 and isdefault eq true`);
  def.IconUrl = '';
  def.Forms = await dv.getText(`systemforms?$select=name,formid&$filter=objecttypecode eq '${q(table)}'`);
  return def;
}

// Noms des formules : colonnes, recherches (nom de navigation), relations 1-N et N-N, libellés en double levés par « (clé) »
function nameMapping(meta, catalog) {
  const items = [];
  const supported = (entity) => !UNSUPPORTED.has(entity) && !catalog.get(entity)?.private;
  const byAttribute = Map.groupBy(meta.ManyToOneRelationships, (r) => r.ReferencingAttribute);

  for (const a of meta.Attributes) {
    // Colonnes dérivées (nom d'une recherche, libellé d'un choix…) exclues, sauf l'image (dérivée de son identifiant).
    // Identifiant d'une adresse (address1_addressid…) : clé primaire secondaire, non exposée
    const image = a.AttributeTypeName?.Value === 'ImageType';
    if ((a.AttributeOf && !image) || !a.IsValidForRead || (a.IsPrimaryId && a.LogicalName !== meta.PrimaryIdAttribute)) continue;
    const text = label(a.DisplayName) ?? a.SchemaName;
    const relations = byAttribute.get(a.LogicalName);
    const lookup = ['Lookup', 'Customer', 'Owner'].includes(a.AttributeType);
    if (!relations || !lookup) {
      // Identifiant relié à une table non exposée (image, étape de processus) : colonne simple
      if (!lookup) items.push([a.LogicalName, text]);
    } else if (relations.length > 1 || a.AttributeType === 'Owner') {
      // Recherche polymorphe (propriétaire, client) : nom de la propriété OData de la valeur
      if (relations.some((r) => supported(r.ReferencedEntity))) items.push([`_${a.LogicalName}_value`, text]);
    } else if (supported(relations[0].ReferencedEntity)) {
      items.push([relations[0].ReferencingEntityNavigationPropertyName, text]);
    }
  }
  for (const r of meta.OneToManyRelationships) {
    if (supported(r.ReferencingEntity)) items.push([r.ReferencedEntityNavigationPropertyName, catalog.get(r.ReferencingEntity)?.name ?? r.ReferencingEntity]);
  }
  for (const r of meta.ManyToManyRelationships) {
    const first = r.Entity1LogicalName === meta.LogicalName;
    const other = first ? r.Entity2LogicalName : r.Entity1LogicalName;
    if (supported(other)) items.push([first ? r.Entity1NavigationPropertyName : r.Entity2NavigationPropertyName, catalog.get(other)?.name ?? other]);
  }
  if (meta.HasNotes) items.push(['{Attachments}', 'Attachments']);

  const counts = Map.groupBy(items, ([, text]) => text);
  return Object.fromEntries(items.map(([key, text]) => [key, counts.get(text).length > 1 ? `${text} (${key})` : text]));
}

// Une entrée OptionSetInfo par colonne de choix (y compris Oui/Non, statut, raison du statut)
function optionSetInfos(def, meta, tableName) {
  const columns = new Map(meta.Attributes.map((a) => [a.LogicalName, a]));
  const entries = [];
  for (const [key, type] of OPTION_SETS) {
    const typeKey = TYPE_KEYS[type];
    if (!typeKey) continue;
    for (const attribute of JSON.parse(def[key]).value) {
      const set = attribute.OptionSet;
      const boolean = typeKey === 'BooleanType';
      const options = boolean ? [set.FalseOption, set.TrueOption] : set.Options;
      const column = label(columns.get(attribute.LogicalName)?.DisplayName ?? attribute.DisplayName) ?? attribute.SchemaName;
      entries.push({
        Type: 'OptionSetInfo',
        Name: set.Name,
        DatasetName: DATASET,
        DisplayName: set.IsGlobal ? label(set.DisplayName) ?? set.Name : `${column} (${tableName})`,
        RelatedEntityName: tableName,
        RelatedColumnInvariantName: attribute.LogicalName,
        OptionSetInfoNameMapping: Object.fromEntries(options.map((o) => [String(o.Value), label(o.Label) ?? String(o.Value)])),
        OptionSetIsGlobal: !!set.IsGlobal,
        OptionSetIsBooleanValued: boolean,
        OptionSetTypeKey: typeKey,
        OptionSetReference: { OptionSetReferenceItem0: { OptionSetReferenceEntityName: tableName, OptionSetReferenceColumnName: attribute.LogicalName } },
      });
    }
  }
  return entries;
}

// Entrées d'une table : { source, optionSets, view }. catalog : entityCatalog(dv), partagé entre les tables
export async function tableEntries(dv, table, catalog) {
  const def = await tableDefinition(dv, table);
  const meta = JSON.parse(def.EntityMetadata);
  const name = label(meta.DisplayCollectionName) ?? meta.LogicalName;
  const source = {
    Name: name,
    IsSampleData: false,
    IsWritable: true,
    Type: 'NativeCDSDataSourceInfo',
    DatasetName: DATASET,
    EntitySetName: meta.EntitySetName,
    LogicalName: meta.LogicalName,
    PreferredName: name,
    IsHidden: false,
    CdsFCBContext: JSON.stringify({ FileType: true, ImageExternalStorage: true }),
    TableDefinition: JSON.stringify(def),
    NativeCDSDataSourceInfoNameMapping: nameMapping(meta, catalog),
  };
  const view = {
    Type: 'ViewInfo',
    Name: `${DATASET}_${meta.LogicalName}_views`,
    DisplayName: `${name} (${VIEWS_LABEL})`,
    RelatedEntityName: name,
    ViewInfoNameMapping: Object.fromEntries(JSON.parse(def.Views).value.map((v) => [v.savedqueryid, v.name])),
  };
  return { source, optionSets: optionSetInfos(def, meta, name), view };
}

const references = (set) => Object.values(set.OptionSetReference ?? {});

// Retire une table des sources (entrée, vues, références aux choix ; choix sans référence restante supprimés)
export function removeTable(dataSources, logicalName) {
  const source = dataSources.find((s) => s.Type === 'NativeCDSDataSourceInfo' && s.LogicalName === logicalName);
  if (!source) return dataSources;
  const result = [];
  for (const s of dataSources) {
    if (s === source || (s.Type === 'ViewInfo' && s.Name === `${DATASET}_${logicalName}_views`)) continue;
    if (s.Type === 'OptionSetInfo') {
      const kept = references(s).filter((r) => r.OptionSetReferenceEntityName !== source.Name);
      if (!kept.length) continue;
      if (kept.length !== references(s).length) {
        const first = kept[0];
        result.push({
          ...s, RelatedEntityName: first.OptionSetReferenceEntityName, RelatedColumnInvariantName: first.OptionSetReferenceColumnName,
          OptionSetReference: Object.fromEntries(kept.map((r, i) => [`OptionSetReferenceItem${i}`, r])),
        });
        continue;
      }
    }
    result.push(s);
  }
  return result;
}

// Ajoute (ou remplace) une table : ordre de Studio, choix, puis vues, puis les autres sources ; choix global partagé : une référence de plus
export function addTable(dataSources, { source, optionSets, view }) {
  const rest = removeTable(dataSources, source.LogicalName);
  const sets = rest.filter((s) => s.Type === 'OptionSetInfo');
  for (const set of optionSets) {
    const index = sets.findIndex((s) => s.Name === set.Name);
    if (index < 0) {
      sets.push(set);
      continue;
    }
    const refs = [...references(sets[index]), ...references(set)];
    sets[index] = { ...sets[index], OptionSetReference: Object.fromEntries(refs.map((r, i) => [`OptionSetReferenceItem${i}`, r])) };
  }
  const views = [...rest.filter((s) => s.Type === 'ViewInfo'), view];
  const others = rest.filter((s) => s.Type !== 'OptionSetInfo' && s.Type !== 'ViewInfo' && s.Type !== 'NativeCDSDataSourceInfo');
  const tables = [...rest.filter((s) => s.Type === 'NativeCDSDataSourceInfo'), source];
  return [...sets, ...views, ...others, ...tables];
}

// ---- Fichiers de l'app : apps/<App>/<App>.msapr et apps/<App>/datasources.yaml ----

export const DECLARATION = 'datasources.yaml';
const SOURCES = 'References/DataSources.json';

export function msaprOf(appDir) {
  const name = existsSync(appDir) && readdirSync(appDir).find((f) => f.endsWith('.msapr'));
  if (!name) throw new Error(`${appDir} : aucun .msapr (lance \`pp pull\`)`);
  return join(appDir, name);
}

// Toutes les sources du .msapr (tableau DataSources) ; tablesIn : tables Dataverse [{ name, logicalName }]
export function readSources(msapr) {
  const entry = readZipEntry(msapr, SOURCES);
  return entry ? JSON.parse(stripBom(entry.toString('utf8'))).DataSources ?? [] : [];
}

export const tablesIn = (dataSources) => dataSources.filter((s) => s.Type === 'NativeCDSDataSourceInfo')
  .map((s) => ({ name: s.Name, logicalName: s.LogicalName }));

export function writeSources(msapr, dataSources) {
  writeZipEntry(msapr, SOURCES, Buffer.from(JSON.stringify({ DataSources: dataSources }), 'utf8'));
}

// Noms logiques de datasources.yaml (en minuscules), undefined si le fichier n'existe pas
export function declaredTables(appDir) {
  const file = join(appDir, DECLARATION);
  if (!existsSync(file)) return undefined;
  const data = parse(readFileSync(file, 'utf8')) ?? {};
  if (data.Tables !== undefined && !(Array.isArray(data.Tables) && data.Tables.every((t) => typeof t === 'string'))) {
    throw new Error(`${file} : Tables doit être une liste de noms logiques de tables`);
  }
  return (data.Tables ?? []).map((t) => t.toLowerCase());
}

export function writeDeclaration(appDir, tables) {
  const lines = ["# Tables Dataverse de l'app (noms logiques), ajoutées au .msapr par `pp apps sync`", 'Tables:', ...tables.map((t) => `  - ${t}`)];
  writeFileSync(join(appDir, DECLARATION), lines.join('\n') + '\n');
}

// Dossiers des canvas apps du projet (apps/<App>/)
export function appDirs(project) {
  if (!existsSync(project.paths.apps)) return [];
  return readdirSync(project.paths.apps, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(project.paths.apps, e.name));
}

// Connexion v9.0 et catalogue des tables, établis au premier appel puis partagés entre les apps (aucun appel : hors ligne)
export function session(project) {
  let pending;
  return () => pending ??= (async () => {
    console.log(styleText('gray', `Connexion à ${project.envUrl}…`));
    const dv = await connect(project, { version: '9.0' });
    return { dv, catalog: await entityCatalog(dv) };
  })();
}

export async function generate(ctx, table) {
  const { dv, catalog } = await ctx();
  if (!catalog.has(table)) throw new Error(`Table inconnue dans l'environnement : ${table}`);
  return tableEntries(dv, table, catalog);
}

// Après pp tables push : régénère les tables modifiées dans les apps qui les utilisent (sinon pa-formulas valide contre un schéma périmé)
export async function refreshApps(project, tables) {
  const wanted = new Set(tables.map((t) => t.toLowerCase()));
  const targets = appDirs(project).flatMap((dir) => {
    try {
      const msapr = msaprOf(dir);
      const used = tablesIn(readSources(msapr)).map((t) => t.logicalName.toLowerCase()).filter((t) => wanted.has(t));
      return used.length ? [{ dir, msapr, used }] : [];
    } catch {
      return [];
    }
  });
  if (!targets.length) return;
  const ctx = session(project);
  for (const { dir, msapr, used } of targets) {
    let sources = readSources(msapr);
    for (const table of used) sources = addTable(sources, await generate(ctx, table));
    writeSources(msapr, sources);
    console.log(`${styleText('cyan', '~')} ${relative(project.root, dir)} : ${used.join(', ')} régénérée(s)`);
  }
}
