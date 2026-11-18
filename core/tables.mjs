// Specs de tables (tables/*.yaml) → plan comparé à l'environnement → appels Web API metadata.
// Création, et modification non destructive de l'existant (libellés, longueurs, bornes, niveau requis, options).
// Changements de type et suppressions seulement signalés, sauf en mode destructif : appliqués.
// Le sens inverse (environnement → YAML) est dans tables-pull.mjs.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { checkFormulas } from './formula-columns.mjs';
import { languageCode, lcid } from './languages.mjs';
import { parallel } from './parallel.mjs';
import { readYaml } from './fs.mjs';
import { tr } from './i18n.mjs';

const CRM = 'Microsoft.Dynamics.CRM.';

// AttributeType du YAML → AttributeTypeName renvoyé par Dataverse
export const TYPE_NAMES = {
  String: 'StringType', Memo: 'MemoType', Integer: 'IntegerType', Decimal: 'DecimalType', Double: 'DoubleType',
  Money: 'MoneyType', DateTime: 'DateTimeType', Boolean: 'BooleanType', Picklist: 'PicklistType',
  MultiSelectPicklist: 'MultiSelectPicklistType', Lookup: 'LookupType', File: 'FileType', Image: 'ImageType',
};
export const YAML_TYPES = Object.fromEntries(Object.entries(TYPE_NAMES).map(([type, name]) => [name, type]));

// SourceType de la Web API : 0 simple, 1 calculée, 2 cumul, 3 formule
export const SOURCE_TYPES = { Formula: 3 };

export const CASCADE_DEFAULTS = { Assign: 'NoCascade', Delete: 'RemoveLink', Merge: 'NoCascade', Reparent: 'NoCascade', Share: 'NoCascade', Unshare: 'NoCascade' };

// Fichiers en _ ignorés (ex. _exemple.yaml copié par pp init) : validés, jamais appliqués
export function specFiles(project) {
  const dir = project.paths.tables;
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => /\.ya?ml$/.test(f) && !f.startsWith('_')).map((f) => join(dir, f));
}

// Préfixe, préfixe d'options, langue de base et langues installées : tout ce qu'il faut pour développer les raccourcis du YAML
export async function solutionContext(dv, solution) {
  const filter = encodeURIComponent(`uniquename eq ${quote(solution)}`);
  const [found] = (await dv.get(`solutions?$filter=${filter}&$select=uniquename&$expand=publisherid($select=customizationprefix,customizationoptionvalueprefix)`)).value;
  if (!found) throw new Error(tr`Solution '${solution}' introuvable dans l'environnement.`);
  const [org] = (await dv.get('organizations?$select=languagecode')).value;
  const { RetrieveProvisionedLanguages: languages } = await dv.get('RetrieveProvisionedLanguages()');
  return {
    solution: found.uniquename,
    prefix: found.publisherid.customizationprefix,
    optionPrefix: found.publisherid.customizationoptionvalueprefix,
    language: org.languagecode,
    languages,
  };
}

// Composants de la solution des types donnés (codes componenttype)
export async function solutionComponents(dv, solution, types, select = 'objectid') {
  const [found] = (await dv.get(`solutions?$filter=${encodeURIComponent(`uniquename eq ${quote(solution)}`)}&$select=solutionid`)).value;
  if (!found) throw new Error(tr`Solution '${solution}' introuvable dans l'environnement.`);
  const filter = `_solutionid_value eq ${found.solutionid} and (${types.map((t) => `componenttype eq ${t}`).join(' or ')})`;
  return dv.getAll(`solutioncomponents?$filter=${filter}&$select=${select}`);
}

// Noms avec ou sans préfixe du publisher
export const naming = (prefix) => ({
  withPrefix: (name) => (name.toLowerCase().startsWith(`${prefix}_`) ? name : `${prefix}_${name}`),
  bare: (name) => name.replace(new RegExp(`^${prefix}_`, 'i'), ''),
  ours: (name) => name.toLowerCase().startsWith(`${prefix}_`),
});

export const readSpecs = (files) => files.map((file) => ({ file, data: readYaml(file) }));

// Modèle résolu : noms logiques préfixés, références (lookups, clés, choix globaux) vers les noms réels.
// Chaque table et choix garde son origine (source : fichier et rang) pour le pull.
export function resolveSpecs(specs, { prefix }) {
  const { withPrefix } = naming(prefix);
  const from = (key) => specs.flatMap(({ file, data }) => (data[key] ?? []).map((spec, index) => ({ spec, source: { file, index } })));

  const optionSets = from('GlobalOptionSets').map((o) => ({ ...o, name: withPrefix(o.spec.Name).toLowerCase() }));
  const tables = from('Tables').map((t) => {
    const schemaName = t.spec.SchemaName && withPrefix(t.spec.SchemaName);
    return { ...t, isNew: !!t.spec.SchemaName, schemaName, logicalName: (schemaName ?? t.spec.LogicalName).toLowerCase() };
  });

  // Une référence vise d'abord un élément du YAML (avec ou sans préfixe), sinon un nom logique existant
  const lookup = (items, nameOf) => {
    const index = new Map();
    for (const item of items) for (const n of nameOf(item)) index.set(n.toLowerCase(), item);
    return (ref) => index.get(ref.toLowerCase()) ?? index.get(withPrefix(ref).toLowerCase());
  };
  const findTable = lookup(tables, (t) => [t.logicalName, t.spec.SchemaName ?? t.spec.LogicalName]);
  const findOptionSet = lookup(optionSets, (o) => [o.name, o.spec.Name]);

  for (const table of tables) {
    const primary = table.spec.PrimaryName;
    table.primary = primary && { schemaName: withPrefix(primary.SchemaName), logicalName: withPrefix(primary.SchemaName).toLowerCase(), spec: { ...primary, AttributeType: 'String' }, isPrimary: true };
    table.attributes = (table.spec.Attributes ?? []).map((spec) => {
      const schemaName = withPrefix(spec.SchemaName);
      const attr = { spec, schemaName, logicalName: schemaName.toLowerCase() };
      if (spec.AttributeType === 'Lookup') {
        const target = spec.Targets[0];
        attr.target = findTable(target)?.logicalName ?? target.toLowerCase();
        attr.relationship = spec.RelationshipSchemaName
          ? withPrefix(spec.RelationshipSchemaName)
          : defaultRelationship(prefix, table.logicalName, attr.logicalName, attr.target);
      }
      if (spec.GlobalOptionSet) attr.optionSet = findOptionSet(spec.GlobalOptionSet)?.name ?? spec.GlobalOptionSet.toLowerCase();
      return attr;
    });
    const columns = new Map([table.primary, ...table.attributes].filter(Boolean).map((a) => [a.spec.SchemaName.toLowerCase(), a.logicalName]));
    table.keys = (table.spec.Keys ?? []).map((spec) => ({
      spec,
      schemaName: withPrefix(spec.SchemaName),
      attributes: spec.KeyAttributes.map((c) => columns.get(c.toLowerCase()) ?? c.toLowerCase()),
    }));
    table.manyToMany = (table.spec.ManyToMany ?? []).map((spec) => {
      const target = findTable(spec.Target)?.logicalName ?? spec.Target.toLowerCase();
      return { spec, target, schemaName: spec.SchemaName ? withPrefix(spec.SchemaName) : defaultManyToMany(prefix, table.logicalName, target) };
    });
  }
  return { tables, optionSets };
}

export function defaultRelationship(prefix, table, column, target) {
  const { bare } = naming(prefix);
  return `${prefix}_${bare(table)}_${bare(column)}_${bare(target)}`;
}

// Nom par défaut d'une relation N:N, comme dans le maker : <préfixe>_<table>_<cible>
export function defaultManyToMany(prefix, table, target) {
  const { bare } = naming(prefix);
  return `${prefix}_${bare(table)}_${bare(target)}`;
}

// --- Libellés ---
// Dans le YAML : texte simple (langue de base) ou dictionnaire par code de langue ({ fr: Projet, en: Project }).
// Forme commune pour comparer : { <LCID>: texte }.

export function labelMap(value, ctx) {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'object') return { [ctx.language]: String(value) };
  const map = {};
  for (const [code, text] of Object.entries(value)) {
    const id = lcid(code);
    if (ctx.languages && !ctx.languages.includes(id)) {
      throw new Error(tr`Langue '${code}' (${id}) non installée dans l'environnement (installées : ${ctx.languages.map(languageCode).join(', ')}).`);
    }
    map[id] = String(text);
  }
  return map;
}

// Libellé de la Web API → { <LCID>: texte }
export const envLabel = (lbl) => Object.fromEntries((lbl?.LocalizedLabels ?? []).filter((l) => l.Label).map((l) => [l.LanguageCode, l.Label]));

// { <LCID>: texte } → YAML : texte simple si seule la langue de base est renseignée
export function yamlLabel(map, ctx) {
  const ids = Object.keys(map ?? {}).map(Number);
  if (!ids.length) return undefined;
  if (ids.length === 1 && ids[0] === ctx.language) return map[ctx.language];
  const ordered = [ctx.language, ...ids.filter((id) => id !== ctx.language)].filter((id) => map[id] !== undefined);
  return Object.fromEntries(ordered.map((id) => [languageCode(id), map[id]]));
}

// Les langues demandées ont le bon texte (les autres langues de l'environnement ne comptent pas)
export const sameLabel = (want, have) => Object.entries(want ?? {}).every(([id, text]) => have?.[id] === text);

const label = (value, ctx) => {
  const map = labelMap(value, ctx);
  return map && { LocalizedLabels: Object.entries(map).map(([id, text]) => ({ Label: text, LanguageCode: Number(id) })) };
};
const showLabel = (map) => {
  const entries = Object.entries(map ?? {});
  if (!entries.length) return '∅';
  if (entries.length === 1) return `"${entries[0][1]}"`;
  return `{ ${entries.map(([id, text]) => `${languageCode(Number(id))}: "${text}"`).join(', ')} }`;
};

// --- Propriétés comparées (plan) et récupérées (pull) ---
// kind : label, managed ({ Value }), plain. env : nom dans la Web API, s'il diffère. default : valeur quand la propriété est absente du YAML
// (sans default : pas comparée si absente). fixed : écart signalé, jamais appliqué.
// loss : sens qui peut invalider des données existantes. enableOnly : activation seulement.

const prop = (name, kind, extra = {}) => ({ name, kind, ...extra });
const shrink = (from, to) => to < from;
const grow = (from, to) => to > from;
const bounds = (min, max) => [prop('MinValue', 'plain', { default: min, loss: grow }), prop('MaxValue', 'plain', { default: max, loss: shrink })];

const COLUMN_COMMON = [
  prop('DisplayName', 'label'),
  prop('Description', 'label'),
  prop('RequiredLevel', 'managed', { default: 'None' }),
  prop('IsAuditEnabled', 'managed', { default: true }),
];
const COLUMN_TYPES = {
  String: [
    prop('MaxLength', 'plain', { default: 100, loss: shrink }),
    prop('FormatName', 'managed', { default: 'Text', fixed: true }),
    // Numérotation automatique (ex. PRJ-{SEQNUM:5}) : modifiable, les valeurs déjà attribuées restent
    prop('AutoNumberFormat', 'plain', { default: null }),
  ],
  Memo: [prop('MaxLength', 'plain', { default: 2000, loss: shrink }), prop('FormatName', 'managed', { default: 'TextArea', fixed: true })],
  Integer: [...bounds(-2147483648, 2147483647), prop('Format', 'plain', { default: 'None', fixed: true })],
  Decimal: [prop('Precision', 'plain', { default: 2, loss: shrink }), ...bounds(-100000000000, 100000000000)],
  Double: [prop('Precision', 'plain', { default: 2, loss: shrink }), ...bounds(-100000000000, 100000000000)],
  // Precision n'a de sens que si PrecisionSource vaut 0 : voir columnProps
  Money: [prop('Precision', 'plain', { loss: shrink }), prop('PrecisionSource', 'plain', { fixed: true }), ...bounds(-922337203685477, 922337203685477)],
  DateTime: [prop('Format', 'plain', { default: 'DateAndTime', fixed: true }), prop('DateTimeBehavior', 'managed', { default: 'UserLocal', fixed: true })],
  Boolean: [prop('DefaultValue', 'plain', { default: false })],
  Picklist: [prop('DefaultFormValue', 'plain', { default: null })],
  MultiSelectPicklist: [prop('DefaultFormValue', 'plain', { default: null })],
  File: [prop('MaxSizeInKB', 'plain', { default: 32768, fixed: true })],
  // IsPrimaryImage : la première colonne image de la table le devient d'office
  Image: [prop('MaxSizeInKB', 'plain', { default: 10240, fixed: true }), prop('CanStoreFullImage', 'plain', { default: false, fixed: true }), prop('IsPrimaryImage', 'plain', { fixed: true })],
  Lookup: [],
};

// Formule Power Fx d'une colonne formule, telle que Dataverse la stocke (noms logiques)
const FORMULA = prop('Formula', 'plain', { env: 'FormulaDefinition' });

// Défauts constatés dans Dataverse : audit désactivé sur les lookups et les colonnes formule,
// longueur d'une colonne formule texte imposée (4000)
export function columnProps(spec, { isPrimary } = {}) {
  const props = [...COLUMN_COMMON, ...COLUMN_TYPES[spec.AttributeType], ...(spec.Formula ? [FORMULA] : [])];
  return props
    .filter((p) => !(spec.Formula && p.name === 'MaxLength'))
    // Nom principal : seules les propriétés de PrimaryName (schéma) sont comparées
    .filter((p) => !(isPrimary && ['IsAuditEnabled', 'FormatName'].includes(p.name)))
    .map((p) => {
      if (isPrimary && p.name === 'RequiredLevel') return { ...p, default: 'ApplicationRequired' };
      if (p.name === 'IsAuditEnabled' && (spec.AttributeType === 'Lookup' || spec.Formula)) return { ...p, default: false };
      if (spec.AttributeType === 'Money' && p.name === 'PrecisionSource') return { ...p, default: spec.Precision === undefined ? 2 : 0 };
      return p;
    });
}

export const TABLE_PROPS = [
  prop('DisplayName', 'label'),
  prop('DisplayCollectionName', 'label'),
  prop('Description', 'label'),
  prop('OwnershipType', 'plain', { default: 'UserOwned', fixed: true }),
  prop('HasActivities', 'plain', { default: false, enableOnly: true }),
  prop('HasNotes', 'plain', { default: false, enableOnly: true }),
  prop('ChangeTrackingEnabled', 'plain', { default: false }),
  prop('IsAuditEnabled', 'managed', { default: false }),
  prop('IsQuickCreateEnabled', 'plain', { default: false }),
  prop('EntityColor', 'plain', { default: null }),
];

// Valeur actuelle dans l'environnement, sous la forme du YAML (libellés : { <LCID>: texte })
export function envValue(current, { name, kind, env }) {
  const value = current?.[env ?? name];
  if (kind === 'label') return envLabel(value);
  if (kind === 'managed') return value?.Value;
  if (name === 'DefaultFormValue') return value === -1 ? null : value ?? null;
  if (name === 'EntityColor' || name === 'AutoNumberFormat' || name === 'Formula') return value || null;
  return value;
}

// Libellés par défaut des booléens, dans la langue de base
export const booleanDefaults = (ctx) => (ctx.language === 1036 ? ['Oui', 'Non'] : ['Yes', 'No']);

// --- Corps des requêtes Web API ---

const managed = (value) => value === undefined ? undefined : { Value: value };
// Retire les propriétés non renseignées
const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));
const optionLabel = (option) => (typeof option === 'object' && option !== null && 'Label' in option ? option : { Label: option });

function options(list, ctx) {
  return list.map((option, i) => {
    const o = optionLabel(option);
    return clean({ Value: o.Value ?? ctx.optionPrefix * 10000 + i, Label: label(o.Label, ctx), Description: label(o.Description, ctx), Color: o.Color });
  });
}

export function optionSetBody({ name, spec }, ctx) {
  return clean({
    '@odata.type': `${CRM}OptionSetMetadata`,
    Name: name,
    DisplayName: label(spec.DisplayName, ctx),
    Description: label(spec.Description, ctx),
    IsGlobal: true,
    OptionSetType: 'Picklist',
    Options: options(spec.Options, ctx),
  });
}

function commonAttribute(spec, schemaName, ctx) {
  return {
    SchemaName: schemaName,
    DisplayName: label(spec.DisplayName, ctx),
    Description: label(spec.Description, ctx),
    RequiredLevel: managed(spec.RequiredLevel ?? 'None'),
    IsAuditEnabled: managed(spec.IsAuditEnabled),
    // Colonne formule : la formule est validée par Dataverse (syntaxe, noms, type du résultat)
    SourceType: spec.Formula && SOURCE_TYPES.Formula,
    FormulaDefinition: spec.Formula,
  };
}

// optionSetId : MetadataId du choix global, connu seulement au moment du push
export function attributeBody({ spec, schemaName }, ctx, optionSetId) {
  const common = commonAttribute(spec, schemaName, ctx);
  const type = (name) => ({ '@odata.type': `${CRM}${name}AttributeMetadata`, ...common });
  const [yes, no] = booleanDefaults(ctx);
  switch (spec.AttributeType) {
    case 'String':
      return clean({ ...type('String'), MaxLength: spec.MaxLength ?? 100, FormatName: { Value: spec.FormatName ?? 'Text' }, AutoNumberFormat: spec.AutoNumberFormat });
    case 'Memo':
      return clean({ ...type('Memo'), MaxLength: spec.MaxLength ?? 2000, FormatName: { Value: spec.FormatName ?? 'TextArea' } });
    case 'Integer':
      return clean({ ...type('Integer'), MinValue: spec.MinValue ?? -2147483648, MaxValue: spec.MaxValue ?? 2147483647, Format: spec.Format ?? 'None' });
    case 'Decimal':
    case 'Double':
      return clean({
        ...type(spec.AttributeType), Precision: spec.Precision ?? 2, MinValue: spec.MinValue ?? -100000000000, MaxValue: spec.MaxValue ?? 100000000000,
      });
    case 'Money':
      return clean({
        ...type('Money'),
        Precision: spec.Precision ?? 2,
        PrecisionSource: spec.PrecisionSource ?? (spec.Precision === undefined ? 2 : 0),
        MinValue: spec.MinValue ?? -922337203685477,
        MaxValue: spec.MaxValue ?? 922337203685477,
      });
    case 'DateTime':
      return clean({ ...type('DateTime'), Format: spec.Format ?? 'DateAndTime', DateTimeBehavior: { Value: spec.DateTimeBehavior ?? 'UserLocal' } });
    case 'Boolean':
      return clean({
        ...type('Boolean'),
        DefaultValue: spec.DefaultValue ?? false,
        OptionSet: {
          '@odata.type': `${CRM}BooleanOptionSetMetadata`,
          TrueOption: { Value: 1, Label: label(spec.TrueOption ?? yes, ctx) },
          FalseOption: { Value: 0, Label: label(spec.FalseOption ?? no, ctx) },
        },
      });
    case 'Picklist':
    case 'MultiSelectPicklist':
      return clean({
        ...type(spec.AttributeType),
        DefaultFormValue: spec.DefaultFormValue,
        ...(spec.GlobalOptionSet
          ? { 'GlobalOptionSet@odata.bind': `/GlobalOptionSetDefinitions(${optionSetId})` }
          : { OptionSet: { '@odata.type': `${CRM}OptionSetMetadata`, IsGlobal: false, OptionSetType: 'Picklist', Options: options(spec.Options, ctx) } }),
      });
    case 'File':
      return clean({ ...type('File'), MaxSizeInKB: spec.MaxSizeInKB ?? 32768 });
    case 'Image':
      return clean({ ...type('Image'), MaxSizeInKB: spec.MaxSizeInKB ?? 10240, CanStoreFullImage: spec.CanStoreFullImage ?? false, IsPrimaryImage: spec.IsPrimaryImage });
    default:
      throw new Error(tr`AttributeType non géré : ${spec.AttributeType}`);
  }
}

export function relationshipBody(table, attr, ctx) {
  return {
    '@odata.type': `${CRM}OneToManyRelationshipMetadata`,
    SchemaName: attr.relationship,
    ReferencedEntity: attr.target,
    ReferencingEntity: table.logicalName,
    CascadeConfiguration: { ...CASCADE_DEFAULTS, ...attr.spec.CascadeConfiguration },
    Lookup: clean({ '@odata.type': `${CRM}LookupAttributeMetadata`, ...commonAttribute(attr.spec, attr.schemaName, ctx) }),
  };
}

export function tableBody(table, ctx) {
  const { spec, primary } = table;
  return clean({
    '@odata.type': `${CRM}EntityMetadata`,
    SchemaName: table.schemaName,
    DisplayName: label(spec.DisplayName, ctx),
    DisplayCollectionName: label(spec.DisplayCollectionName, ctx),
    Description: label(spec.Description, ctx),
    OwnershipType: spec.OwnershipType ?? 'UserOwned',
    IsActivity: false,
    HasActivities: spec.HasActivities ?? false,
    HasNotes: spec.HasNotes ?? false,
    ChangeTrackingEnabled: spec.ChangeTrackingEnabled,
    IsAuditEnabled: managed(spec.IsAuditEnabled),
    IsQuickCreateEnabled: spec.IsQuickCreateEnabled,
    EntityColor: spec.EntityColor,
    Attributes: [{
      ...attributeBody({ spec: { ...primary.spec, RequiredLevel: primary.spec.RequiredLevel ?? 'ApplicationRequired' }, schemaName: primary.schemaName }, ctx),
      IsPrimaryName: true,
    }],
  });
}

// La table d'intersection prend le nom de la relation, comme dans le maker
export function manyToManyBody(table, rel) {
  return {
    '@odata.type': `${CRM}ManyToManyRelationshipMetadata`,
    SchemaName: rel.schemaName,
    Entity1LogicalName: table.logicalName,
    Entity2LogicalName: rel.target,
    IntersectEntityName: rel.schemaName.toLowerCase(),
  };
}

export function keyBody(key, ctx) {
  return { SchemaName: key.schemaName, DisplayName: label(key.spec.DisplayName, ctx), KeyAttributes: key.attributes };
}

// --- Lecture de l'existant ---

export const quote = (name) => `'${name.replace(/'/g, "''")}'`;
const entityPath = (logicalName) => `EntityDefinitions(LogicalName=${quote(logicalName)})`;
const castName = (type) => `${CRM}${type}AttributeMetadata`;

// Une table, avec le détail de ses colonnes (une requête par type : MaxLength, bornes, options… n'existent
// que sur le type dérivé), ses clés, ses lookups et ses relations N:N. undefined si elle n'existe pas.
export async function readTable(dv, logicalName, yamlTypes = []) {
  const found = await dv.find(`${entityPath(logicalName)}?$select=LogicalName,SchemaName,IsCustomEntity,PrimaryNameAttribute,${TABLE_PROPS.map((p) => p.name).join(',')}`
    + '&$expand=Attributes($select=LogicalName,SchemaName,AttributeTypeName,IsCustomAttribute,AttributeOf)'
    + ',Keys($select=LogicalName,SchemaName,DisplayName,KeyAttributes,EntityKeyIndexStatus)'
    + ',ManyToOneRelationships($select=SchemaName,ReferencingAttribute,ReferencedEntity,CascadeConfiguration)'
    + ',ManyToManyRelationships($select=SchemaName,Entity1LogicalName,Entity2LogicalName)');
  if (!found) return undefined;
  found.details = new Map();
  const envTypes = found.Attributes.filter((a) => a.IsCustomAttribute).map((a) => YAML_TYPES[a.AttributeTypeName?.Value]);
  const types = new Set(['String', ...yamlTypes, ...envTypes].filter(Boolean));
  for (const type of types) {
    const expand = ['Picklist', 'MultiSelectPicklist', 'Boolean'].includes(type) ? '?$expand=OptionSet' : '';
    for (const a of (await dv.get(`${entityPath(logicalName)}/Attributes/${castName(type)}${expand}`)).value) found.details.set(a.LogicalName, a);
  }
  return found;
}

// État actuel dans l'environnement des tables et choix du YAML
export async function readEnvironment(dv, model) {
  // Lectures en parallèle (pool de 8) : une table / un choix par worker. Les écritures du push restent séquentielles.
  const tables = new Map();
  await parallel(model.tables, async (table) => {
    const found = await readTable(dv, table.logicalName, table.attributes.map((a) => a.spec.AttributeType));
    if (found) tables.set(table.logicalName, found);
  });
  const optionSets = new Map();
  const referenced = new Set([...model.optionSets.map((o) => o.name), ...model.tables.flatMap((t) => t.attributes.map((a) => a.optionSet).filter(Boolean))]);
  await parallel(referenced, async (name) => {
    const found = await dv.find(`GlobalOptionSetDefinitions(Name=${quote(name)})`);
    if (found) optionSets.set(name, found);
  });
  return { tables, optionSets };
}

// Colonnes personnalisées d'une table, sauf celles générées par Dataverse (AttributeOf renseigné,
// <colonne>_base d'une colonne Money, <colonne>id d'une colonne Image) et le nom principal.
// Une colonne Image a elle-même AttributeOf (vers <colonne>id) : elle est gardée.
export function customColumns(table) {
  const custom = table.Attributes.filter((a) => a.IsCustomAttribute);
  const typeOf = new Map(custom.map((a) => [a.LogicalName, a.AttributeTypeName?.Value]));
  return custom.filter((a) => (!a.AttributeOf || a.AttributeTypeName?.Value === 'ImageType')
    && a.LogicalName !== table.PrimaryNameAttribute
    && !(a.LogicalName.endsWith('_base') && typeOf.get(a.LogicalName.slice(0, -5)) === 'MoneyType')
    && !(a.LogicalName.endsWith('id') && typeOf.get(a.LogicalName.slice(0, -2)) === 'ImageType'));
}

// Relations N:N personnalisées vues depuis une table, rattachées à une seule table du YAML :
// celle qui la déclare déjà, sinon Entity1 si elle est dans le YAML, sinon Entity2
export function ownedManyToMany(table, inModel, declaredBy, ours) {
  return (table.ManyToManyRelationships ?? []).filter((r) => {
    if (!ours(r.SchemaName)) return false;
    const owner = declaredBy.get(r.SchemaName.toLowerCase())
      ?? (inModel(r.Entity1LogicalName) ? r.Entity1LogicalName : r.Entity2LogicalName);
    return owner === table.LogicalName;
  });
}

export const manyToManyOwners = (model) => new Map(model.tables.flatMap((t) => t.manyToMany.map((r) => [r.schemaName.toLowerCase(), t.logicalName])));

async function tableExists(dv, env, logicalName) {
  if (env.tables.has(logicalName)) return true;
  return !!(await dv.find(`${entityPath(logicalName)}?$select=LogicalName`));
}

// --- Écarts entre le YAML et l'existant ---

const show = (v) => (typeof v === 'string' ? `"${v}"` : v === null || v === undefined ? '∅' : String(v));

// Écarts d'un élément : changes (applicables) et fixed (signalés seulement, [nom, actuel, voulu])
function compare(spec, current, props, ctx) {
  const changes = [];
  const fixed = [];
  for (const p of props) {
    const wanted = spec[p.name] ?? p.default;
    if (wanted === undefined) continue;
    const now = envValue(current, p);
    if (p.kind === 'label') {
      const map = labelMap(wanted, ctx);
      if (!sameLabel(map, now)) changes.push({ ...p, from: showLabel(now), to: showLabel(map), value: map });
      continue;
    }
    if (now === wanted) continue;
    if (p.fixed || (p.enableOnly && !wanted)) fixed.push([p.name, now, wanted]);
    else changes.push({ ...p, from: show(now), to: show(wanted), value: wanted, loss: now !== undefined && now !== null && !!p.loss?.(now, wanted) });
  }
  return { changes, fixed };
}

// Corps du PUT : la définition actuelle complète, avec les propriétés modifiées
function updatedBody(current, changes, type) {
  const { '@odata.context': _, OptionSet, GlobalOptionSet, Attributes, Keys, ManyToOneRelationships, ManyToManyRelationships, details, ...body } = current;
  body['@odata.type'] = type;
  for (const c of changes) {
    if (c.kind === 'label') body[c.name] = { LocalizedLabels: Object.entries(c.value).map(([id, text]) => ({ Label: text, LanguageCode: Number(id) })) };
    else if (c.kind === 'managed') body[c.name] = { ...current[c.name], Value: c.value };
    else body[c.env ?? c.name] = c.value === null && c.name === 'DefaultFormValue' ? -1 : c.value;
  }
  return body;
}

const describe = (changes) => changes.map((c) => `${c.name} ${c.from} → ${c.to}`).join(', ');

// Options existantes, libellés sous forme { <LCID>: texte }
export const envOptions = (list) => list.map((o) => ({
  value: o.Value, label: envLabel(o.Label), description: envLabel(o.Description), color: o.Color || undefined,
}));

// Option du YAML ↔ option existante : par Value si elle est donnée, sinon par libellé (une langue en commun suffit).
// Renvoie pour chaque option du YAML l'option trouvée (ou undefined), et les options existantes non reconnues.
export function matchOptions(list, existing, ctx) {
  const matched = new Set();
  const pairs = list.map((option) => {
    const o = optionLabel(option);
    const wanted = labelMap(o.Label, ctx);
    const found = o.Value !== undefined
      ? existing.find((e) => !matched.has(e) && e.value === o.Value)
      : existing.find((e) => !matched.has(e) && Object.entries(wanted).some(([id, text]) => e.label[id] === text));
    if (found) matched.add(found);
    return [o, found];
  });
  return { pairs, orphans: existing.filter((e) => !matched.has(e)) };
}

// Nouvelle option : Value du YAML, ou prochaine valeur libre. L'ordre du YAML ne compte pas.
function optionDiff(list, current, ctx) {
  const existing = envOptions(current);
  let next = Math.max(ctx.optionPrefix * 10000 - 1, ...existing.map((o) => o.value));
  const { pairs, orphans } = matchOptions(list, existing, ctx);
  const inserts = [];
  const updates = [];
  for (const [o, found] of pairs) {
    const lbl = labelMap(o.Label, ctx);
    const description = labelMap(o.Description, ctx);
    if (!found) {
      const value = o.Value ?? ++next;
      next = Math.max(next, value);
      inserts.push({ Value: value, Label: lbl, Description: description, Color: o.Color });
      continue;
    }
    const update = { Value: found.value, from: found.label };
    if (!sameLabel(lbl, found.label)) update.Label = lbl;
    if (description && !sameLabel(description, found.description)) update.Description = description;
    if (o.Color !== undefined && o.Color !== found.color) update.Color = o.Color;
    if (update.Label || update.Description || update.Color) updates.push(update);
  }
  return { inserts, updates, orphans: orphans.map((e) => ({ value: e.value, text: `${showLabel(e.label)} (${e.value})` })) };
}

const apiLabel = (map) => map && { LocalizedLabels: Object.entries(map).map(([id, text]) => ({ Label: text, LanguageCode: Number(id) })) };

// Étapes InsertOptionValue / UpdateOptionValue. target : { OptionSetName } (choix global) ou { EntityLogicalName, AttributeLogicalName }
function optionSteps({ inserts, updates }, target, where, ctx, owner) {
  const steps = inserts.map((o) => ({
    kind: 'option', op: '+', ...owner, label: `${where} : ${showLabel(o.Label)} (${o.Value})`,
    run: (d) => d.post('InsertOptionValue', clean({ ...target, Value: o.Value, Label: apiLabel(o.Label), Description: apiLabel(o.Description), Color: o.Color, SolutionUniqueName: ctx.solution })),
  }));
  for (const o of updates) {
    const change = [o.Label && `${showLabel(o.from)} → ${showLabel(o.Label)}`, o.Description && 'description', o.Color && 'couleur'].filter(Boolean).join(', ');
    steps.push({
      kind: 'option', op: '~', ...owner, label: `${where} : ${o.Value} ${change}`,
      run: (d) => d.post('UpdateOptionValue', clean({ ...target, Value: o.Value, Label: apiLabel(o.Label), Description: apiLabel(o.Description), Color: o.Color, MergeLabels: true, SolutionUniqueName: ctx.solution })),
    });
  }
  return steps;
}

// Options présentes dans l'environnement, absentes du YAML : signalées, ou supprimées en mode destructif
function orphanOptions(orphans, target, where, warnings, destructive, owner) {
  if (!destructive) {
    for (const o of orphans) warnings.push(tr`${where} : option ${o.text} présente dans l'environnement, absente du YAML (non supprimée).`);
    return [];
  }
  return orphans.map((o) => ({
    kind: 'option', op: '-', ...owner, label: `${where} : ${o.text}`,
    run: (d) => d.post('DeleteOptionValue', { ...target, Value: o.value }),
  }));
}

// Modifications d'une colonne personnalisée existante : propriétés (PUT de la définition), options, libellés Oui / Non
function updateColumn(table, attr, current, ctx, warnings, destructive) {
  const { spec } = attr;
  const name = `${table.logicalName}.${attr.logicalName}`;
  const owner = { table: table.logicalName };
  const steps = [];
  // Colonne formule ou non comme dans le YAML : vérifié par plan, sinon elle est recréée
  const { changes, fixed } = compare(spec, current, columnProps(spec, attr), ctx);
  for (const [p, now, wanted] of fixed) warnings.push(tr`${name} : ${p} ${show(now)} dans l'environnement, ${show(wanted)} dans le YAML (non modifié).`);

  for (const c of changes.filter((c) => c.loss)) warnings.push(tr`${name} : ${c.name} ${c.from} → ${c.to}, perte de données possible.`);
  if (changes.length) {
    const path = `${entityPath(table.logicalName)}/Attributes(LogicalName=${quote(attr.logicalName)})`;
    steps.push({
      kind: tr`colonne`, op: '~', ...owner, label: `${name} : ${describe(changes)}`,
      run: async (d) => {
        await d.put(path, updatedBody(current, changes, castName(spec.AttributeType)), { solution: ctx.solution });
        if (changes.some((c) => c.name === 'Formula')) return storedFormula(d, table, attr);
      },
    });
  }

  const target = { EntityLogicalName: table.logicalName, AttributeLogicalName: attr.logicalName };
  if (spec.Options && current.OptionSet && !current.OptionSet.IsGlobal) {
    const options = optionDiff(spec.Options, current.OptionSet.Options, ctx);
    steps.push(...optionSteps(options, target, name, ctx, owner));
    steps.push(...orphanOptions(options.orphans, target, name, warnings, destructive, owner));
  }
  if (spec.AttributeType === 'Boolean' && current.OptionSet) {
    const [yes, no] = booleanDefaults(ctx);
    const updates = [[1, spec.TrueOption ?? yes, current.OptionSet.TrueOption], [0, spec.FalseOption ?? no, current.OptionSet.FalseOption]]
      .map(([value, wanted, now]) => ({ Value: value, from: envLabel(now?.Label), Label: labelMap(wanted, ctx) }))
      .filter((o) => !sameLabel(o.Label, o.from));
    steps.push(...optionSteps({ inserts: [], updates }, target, name, ctx, owner));
  }
  return steps;
}

// Dataverse réécrit la formule (noms d'affichage → noms logiques) : sans report dans le YAML, le plan suivant verrait un écart
async function storedFormula(d, table, attr) {
  const path = `${entityPath(table.logicalName)}/Attributes(LogicalName=${quote(attr.logicalName)})/${castName(attr.spec.AttributeType)}?$select=FormulaDefinition`;
  const { FormulaDefinition } = await d.get(path);
  if (FormulaDefinition !== attr.spec.Formula) return { note: tr`formule stockée sous la forme ${FormulaDefinition} : à reporter dans le YAML (ou \`pp tables pull\`)` };
}

// Une table tout juste créée n'est pas toujours lisible tout de suite (« does not exist ») : relecture répétée,
// jusqu'à une minute. Le statut n'est pas garanti (404 en général) : le message fait foi.
async function readCreated(d, path, tries = 20) {
  for (let i = 1; ; i++) {
    try {
      return await d.get(path);
    } catch (e) {
      if (i === tries || !(e.status === 404 || /does not exist/i.test(e.message))) throw e;
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

// À la création d'une table, Dataverse ignore MaxLength et RequiredLevel du nom principal, HasNotes et HasActivities :
// ils sont appliqués juste après, par une relecture et une modification. La relecture sert aussi de barrière :
// les colonnes, lookups et clés de la table ne sont créés qu'une fois la table lisible.
async function completeTable(d, table, ctx) {
  const path = entityPath(table.logicalName);
  const primaryPath = `${path}/Attributes(LogicalName=${quote(table.primary.logicalName)})/${castName('String')}`;
  const primary = await readCreated(d, primaryPath);
  const columnChanges = compare(table.primary.spec, primary, columnProps(table.primary.spec, table.primary), ctx).changes;
  if (columnChanges.length) await d.put(primaryPath.replace(`/${castName('String')}`, ''), updatedBody(primary, columnChanges, castName('String')), { solution: ctx.solution });
  const current = await readCreated(d, path);
  const tableChanges = compare(table.spec, current, TABLE_PROPS, ctx).changes;
  if (tableChanges.length) await d.put(path, updatedBody(current, tableChanges, `${CRM}EntityMetadata`), { solution: ctx.solution });
}

// --- Plan ---

// Suppression d'une colonne ; un lookup se supprime par sa relation 1:N
function removeColumn(existing, attr, label) {
  const relation = existing.ManyToOneRelationships.find((r) => r.ReferencingAttribute === attr.LogicalName);
  const path = relation
    ? `RelationshipDefinitions(SchemaName=${quote(relation.SchemaName)})`
    : `${entityPath(existing.LogicalName)}/Attributes(LogicalName=${quote(attr.LogicalName)})`;
  return { kind: relation ? 'lookup' : 'colonne', op: '-', table: existing.LogicalName, label, run: (d) => d.delete(path) };
}

// Étapes dans l'ordre : suppressions (mode destructif), choix globaux, tables, colonnes, lookups, colonnes formule
// (elles peuvent lire les précédentes), relations N:N, clés, puis modifications de l'existant.
// Chaque étape : { kind, op (+ création, ~ modification, - suppression), label, table?, optionSet?, run(dv) }.
// Les écarts non applicables vont dans warnings, les blocages dans errors.
// Une propriété absente du YAML vaut son défaut : le YAML décrit l'état complet (sauf les libellés absents, jamais effacés).
// destructive : colonnes, options, relations N:N et clés absentes du YAML supprimées, colonnes au type changé recréées
export async function plan(dv, model, ctx, { destructive = false } = {}) {
  const env = await readEnvironment(dv, model);
  // Suppressions d'abord : une clé avant ses colonnes, une colonne avant sa recréation sous un autre type
  const steps = { removeKey: [], remove: [], optionSet: [], table: [], attribute: [], lookup: [], formula: [], manyToMany: [], key: [], update: [] };
  const warnings = [];
  const errors = [];
  const post = (path, body) => (d) => d.post(path, body, { solution: ctx.solution });
  const { ours } = naming(ctx.prefix);

  for (const set of model.optionSets) {
    const current = env.optionSets.get(set.name);
    if (!current) {
      steps.optionSet.push({ kind: tr`choix global`, op: '+', optionSet: set.name, label: set.name, run: post('GlobalOptionSetDefinitions', optionSetBody(set, ctx)) });
      continue;
    }
    const owner = { optionSet: set.name };
    const { changes } = compare(set.spec, current, [prop('DisplayName', 'label'), prop('Description', 'label')], ctx);
    if (changes.length) {
      steps.update.push({
        kind: tr`choix global`, op: '~', ...owner, label: `${set.name} : ${describe(changes)}`,
        run: (d) => d.put(`GlobalOptionSetDefinitions(${current.MetadataId})`, updatedBody(current, changes, `${CRM}OptionSetMetadata`), { solution: ctx.solution }),
      });
    }
    const options = optionDiff(set.spec.Options, current.Options, ctx);
    steps.update.push(...optionSteps(options, { OptionSetName: set.name }, set.name, ctx, owner));
    steps.update.push(...orphanOptions(options.orphans, { OptionSetName: set.name }, set.name, warnings, destructive, owner));
  }
  const createdSets = new Set(steps.optionSet.map((s) => s.label));

  for (const table of model.tables) {
    const existing = env.tables.get(table.logicalName);
    const path = entityPath(table.logicalName);

    if (!existing && !table.isNew) {
      errors.push(tr`Table '${table.logicalName}' introuvable dans l'environnement (LogicalName désigne une table existante).`);
      continue;
    }
    if (!existing) {
      const body = tableBody(table, ctx);
      steps.table.push({
        kind: 'table', op: '+', table: table.logicalName, label: `${table.logicalName} (${showLabel(labelMap(table.spec.DisplayName, ctx))})`,
        run: async (d) => {
          await d.post('EntityDefinitions', body, { solution: ctx.solution });
          await completeTable(d, table, ctx);
        },
      });
    } else if (table.isNew) {
      const { changes, fixed } = compare(table.spec, existing, TABLE_PROPS, ctx);
      for (const [p, now, wanted] of fixed) {
        warnings.push(tr`${table.logicalName} : ${p} ${show(now)} dans l'environnement, ${show(wanted)} dans le YAML (non modifié).`);
      }
      if (changes.length) {
        steps.update.push({
          kind: 'table', op: '~', table: table.logicalName, label: `${table.logicalName} : ${describe(changes)}`,
          run: async (d) => d.put(path, updatedBody(await d.get(path), changes, `${CRM}EntityMetadata`), { solution: ctx.solution }),
        });
      }
    }

    const current = new Map((existing?.Attributes ?? []).map((a) => [a.LogicalName, a]));
    for (const attr of [table.primary, ...table.attributes].filter(Boolean)) {
      const found = current.get(attr.logicalName);
      const type = attr.spec.AttributeType;
      const name = `${table.logicalName}.${attr.logicalName}`;
      if (found) {
        if (!found.IsCustomAttribute) {
          warnings.push(tr`${name} : colonne standard (non modifiée).`);
          continue;
        }
        // Type ou nature (formule ou non) différents : la colonne ne se modifie pas, elle se recrée (ses données sont perdues)
        const formula = existing.details.get(attr.logicalName)?.SourceType === SOURCE_TYPES.Formula;
        const was = `${YAML_TYPES[found.AttributeTypeName?.Value] ?? found.AttributeTypeName?.Value}${formula ? tr`, formule` : ''}`;
        const wanted = `${type}${attr.spec.Formula ? tr`, formule` : ''}`;
        if (was === wanted) {
          steps.update.push(...updateColumn(table, attr, existing.details.get(attr.logicalName), ctx, warnings, destructive));
          continue;
        }
        if (!destructive || attr.isPrimary) {
          warnings.push(tr`${name} : ${was} dans l'environnement, ${wanted} dans le YAML (non modifiée${attr.isPrimary ? '' : tr`, --destructive la recrée`}).`);
          continue;
        }
        steps.remove.push(removeColumn(existing, found, tr`${name} (${was}, recréée en ${wanted})`));
      }
      if (attr.isPrimary) continue;
      const label = `${name} (${type}${attr.spec.Formula ? tr`, formule` : ''})`;
      if (type === 'Lookup') {
        const known = model.tables.some((t) => t.logicalName === attr.target && (t.isNew || env.tables.has(t.logicalName)));
        if (!known && !(await tableExists(dv, env, attr.target))) {
          errors.push(tr`${label} : table cible '${attr.target}' introuvable.`);
          continue;
        }
        steps.lookup.push({ kind: 'lookup', op: '+', table: table.logicalName, label: `${label} → ${attr.target}`, run: post('RelationshipDefinitions', relationshipBody(table, attr, ctx)) });
        continue;
      }
      if (attr.optionSet && !env.optionSets.has(attr.optionSet) && !createdSets.has(attr.optionSet)) {
        errors.push(tr`${label} : choix global '${attr.optionSet}' introuvable.`);
        continue;
      }
      // Libellés : erreur immédiate si une langue est inconnue ou non installée
      const body = attributeBody(attr, ctx);
      if (attr.spec.Formula) {
        steps.formula.push({
          kind: tr`colonne`, op: '+', table: table.logicalName, label: `${label} : ${attr.spec.Formula}`,
          run: async (d) => {
            await d.post(`${path}/Attributes`, body, { solution: ctx.solution });
            return storedFormula(d, table, attr);
          },
        });
        continue;
      }
      steps.attribute.push({
        kind: tr`colonne`,
        op: '+',
        table: table.logicalName,
        label,
        run: async (d) => {
          if (!attr.optionSet) return d.post(`${path}/Attributes`, body, { solution: ctx.solution });
          const { MetadataId } = await d.get(`GlobalOptionSetDefinitions(Name=${quote(attr.optionSet)})?$select=MetadataId`);
          return d.post(`${path}/Attributes`, attributeBody(attr, ctx, MetadataId), { solution: ctx.solution });
        },
      });
    }

    // Colonnes personnalisées de l'environnement absentes du YAML
    if (existing) {
      const declared = new Set(table.attributes.map((a) => a.logicalName));
      for (const a of customColumns(existing)) {
        if (!ours(a.LogicalName) || declared.has(a.LogicalName)) continue;
        if (destructive) steps.remove.push(removeColumn(existing, a, `${table.logicalName}.${a.LogicalName} (${YAML_TYPES[a.AttributeTypeName?.Value] ?? a.AttributeTypeName?.Value})`));
        else warnings.push(tr`${table.logicalName}.${a.LogicalName} : présente dans l'environnement, absente du YAML.`);
      }
    }

    // Relations N:N : reconnues par leur nom, quelle que soit la table où l'environnement les voit
    for (const rel of table.manyToMany) {
      const label = `${rel.schemaName.toLowerCase()} (${table.logicalName} ↔ ${rel.target})`;
      const found = await dv.find(`RelationshipDefinitions(SchemaName=${quote(rel.schemaName)})/${CRM}ManyToManyRelationshipMetadata?$select=SchemaName,Entity1LogicalName,Entity2LogicalName`);
      if (found) {
        const sides = [found.Entity1LogicalName, found.Entity2LogicalName].sort().join(' ↔ ');
        if (sides !== [table.logicalName, rel.target].sort().join(' ↔ ')) warnings.push(tr`${label} : relie ${sides} dans l'environnement (non modifiée).`);
        continue;
      }
      const known = model.tables.some((t) => t.logicalName === rel.target && (t.isNew || env.tables.has(t.logicalName)));
      if (!known && !(await tableExists(dv, env, rel.target))) {
        errors.push(tr`${label} : table cible '${rel.target}' introuvable.`);
        continue;
      }
      steps.manyToMany.push({ kind: tr`relation N:N`, op: '+', table: table.logicalName, related: rel.target, label, run: post('RelationshipDefinitions', manyToManyBody(table, rel)) });
    }
    if (existing) {
      const owners = manyToManyOwners(model);
      const inModel = (name) => model.tables.some((t) => t.logicalName === name);
      for (const r of ownedManyToMany(existing, inModel, owners, ours)) {
        if (owners.has(r.SchemaName.toLowerCase())) continue;
        if (destructive) {
          steps.remove.push({
            kind: tr`relation N:N`, op: '-', table: table.logicalName, related: r.Entity1LogicalName === table.logicalName ? r.Entity2LogicalName : r.Entity1LogicalName,
            label: `${r.SchemaName.toLowerCase()} (${r.Entity1LogicalName} ↔ ${r.Entity2LogicalName})`,
            run: (d) => d.delete(`RelationshipDefinitions(SchemaName=${quote(r.SchemaName)})`),
          });
        } else warnings.push(tr`${table.logicalName} : relation N:N ${r.SchemaName.toLowerCase()} présente dans l'environnement, absente du YAML.`);
      }
    }

    const keys = new Map((existing?.Keys ?? []).map((k) => [k.LogicalName, k]));
    for (const key of table.keys) {
      const found = keys.get(key.schemaName.toLowerCase());
      // L'index d'une clé est construit en tâche de fond : un échec n'apparaît qu'ici (doublons dans les données, en général)
      if (found?.EntityKeyIndexStatus === 'Failed') warnings.push(tr`${table.logicalName}.${found.LogicalName} : création de l'index en échec (voir les tâches système).`);
      if (found) continue;
      steps.key.push({ kind: tr`clé`, op: '+', table: table.logicalName, label: `${table.logicalName}.${key.schemaName.toLowerCase()} (${key.attributes.join(', ')})`, run: post(`${path}/Keys`, keyBody(key, ctx)) });
    }
    const declaredKeys = new Set(table.keys.map((k) => k.schemaName.toLowerCase()));
    for (const k of keys.values()) {
      if (!ours(k.LogicalName) || declaredKeys.has(k.LogicalName)) continue;
      const label = `${table.logicalName}.${k.LogicalName} (${k.KeyAttributes.join(', ')})`;
      if (destructive) steps.removeKey.push({ kind: tr`clé`, op: '-', table: table.logicalName, label, run: (d) => d.delete(`${path}/Keys(LogicalName=${quote(k.LogicalName)})`) });
      else warnings.push(tr`${label} : clé présente dans l'environnement, absente du YAML.`);
    }
  }

  // Formules nouvelles ou modifiées : vérifiées avant l'envoi (règles de la doc des colonnes formule)
  const formulas = await checkFormulas(dv, model, env, ctx);
  errors.push(...formulas.errors);
  warnings.push(...formulas.warnings);

  const all = Object.values(steps).flat();
  return {
    steps: all,
    warnings,
    errors,
    // Pour la publication : tables et choix globaux concernés par au moins une étape
    touched: {
      tables: [...new Set(all.flatMap((s) => [s.table, s.related]).filter(Boolean))],
      optionSets: [...new Set(all.map((s) => s.optionSet).filter(Boolean))],
    },
  };
}

export async function publish(dv, { tables, optionSets }) {
  const xml = (tag, items) => (items.length ? `<${tag}s>${items.map((i) => `<${tag}>${i}</${tag}>`).join('')}</${tag}s>` : '');
  await dv.post('PublishXml', { ParameterXml: `<importexportxml>${xml('entity', tables)}${xml('optionset', optionSets)}</importexportxml>` });
}
