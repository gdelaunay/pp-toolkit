// Specs de tables (tables/*.yaml) → plan de création comparé à l'environnement → appels Web API metadata.
// Création et ajout seulement : un écart sur un élément existant est signalé, jamais appliqué.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const CRM = 'Microsoft.Dynamics.CRM.';

// AttributeType du YAML → AttributeTypeName renvoyé par Dataverse (comparaison avec l'existant)
const TYPE_NAMES = {
  String: 'StringType', Memo: 'MemoType', Integer: 'IntegerType', Decimal: 'DecimalType', Double: 'DoubleType',
  Money: 'MoneyType', DateTime: 'DateTimeType', Boolean: 'BooleanType', Picklist: 'PicklistType',
  MultiSelectPicklist: 'MultiSelectPicklistType', Lookup: 'LookupType',
};

const CASCADE_DEFAULTS = { Assign: 'NoCascade', Delete: 'RemoveLink', Merge: 'NoCascade', Reparent: 'NoCascade', Share: 'NoCascade', Unshare: 'NoCascade' };

export function specFiles(project) {
  const dir = project.paths.tables;
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).map((f) => join(dir, f));
}

// Préfixe, préfixe d'options et langue : tout ce qu'il faut pour développer les raccourcis du YAML
export async function solutionContext(dv, solution) {
  const filter = encodeURIComponent(`uniquename eq '${solution}'`);
  const [found] = (await dv.get(`solutions?$filter=${filter}&$select=uniquename&$expand=publisherid($select=customizationprefix,customizationoptionvalueprefix)`)).value;
  if (!found) throw new Error(`Solution '${solution}' introuvable dans l'environnement.`);
  const [org] = (await dv.get('organizations?$select=languagecode')).value;
  return {
    solution: found.uniquename,
    prefix: found.publisherid.customizationprefix,
    optionPrefix: found.publisherid.customizationoptionvalueprefix,
    language: org.languagecode,
  };
}

// Modèle résolu : noms logiques préfixés, références (lookups, clés, choix globaux) vers les noms réels
export function resolveSpecs(files, { prefix }) {
  const specs = files.map((file) => parse(readFileSync(file, 'utf8')) ?? {});
  const withPrefix = (name) => (name.toLowerCase().startsWith(`${prefix}_`) ? name : `${prefix}_${name}`);
  const bare = (logical) => logical.replace(new RegExp(`^${prefix}_`), '');

  const optionSets = specs.flatMap((s) => s.GlobalOptionSets ?? []).map((spec) => ({ name: withPrefix(spec.Name).toLowerCase(), spec }));
  const tables = specs.flatMap((s) => s.Tables ?? []).map((spec) => {
    const schemaName = spec.SchemaName && withPrefix(spec.SchemaName);
    return { spec, isNew: !!spec.SchemaName, schemaName, logicalName: (schemaName ?? spec.LogicalName).toLowerCase() };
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
    table.primary = primary && { schemaName: withPrefix(primary.SchemaName), spec: primary };
    table.attributes = (table.spec.Attributes ?? []).map((spec) => {
      const schemaName = withPrefix(spec.SchemaName);
      const attr = { spec, schemaName, logicalName: schemaName.toLowerCase() };
      if (spec.AttributeType === 'Lookup') {
        const target = spec.Targets[0];
        attr.target = findTable(target)?.logicalName ?? target.toLowerCase();
        attr.relationship = spec.RelationshipSchemaName
          ? withPrefix(spec.RelationshipSchemaName)
          : `${prefix}_${bare(table.logicalName)}_${bare(attr.logicalName)}_${bare(attr.target)}`;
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
  }
  return { tables, optionSets };
}

// --- Corps des requêtes Web API ---

const label = (text, language) => text === undefined ? undefined : { LocalizedLabels: [{ Label: text, LanguageCode: language }] };
const managed = (value) => value === undefined ? undefined : { Value: value };
// Retire les propriétés non renseignées
const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

function options(list, { optionPrefix, language }) {
  return list.map((option, i) => {
    const o = typeof option === 'string' ? { Label: option } : option;
    return clean({ Value: o.Value ?? optionPrefix * 10000 + i, Label: label(o.Label, language), Description: label(o.Description, language), Color: o.Color });
  });
}

export function optionSetBody({ name, spec }, ctx) {
  return clean({
    '@odata.type': `${CRM}OptionSetMetadata`,
    Name: name,
    DisplayName: label(spec.DisplayName, ctx.language),
    Description: label(spec.Description, ctx.language),
    IsGlobal: true,
    OptionSetType: 'Picklist',
    Options: options(spec.Options, ctx),
  });
}

function commonAttribute(spec, schemaName, ctx) {
  return {
    SchemaName: schemaName,
    DisplayName: label(spec.DisplayName, ctx.language),
    Description: label(spec.Description, ctx.language),
    RequiredLevel: managed(spec.RequiredLevel ?? 'None'),
    IsAuditEnabled: managed(spec.IsAuditEnabled),
  };
}

// optionSetId : MetadataId du choix global, connu seulement au moment de l'apply
export function attributeBody({ spec, schemaName }, ctx, optionSetId) {
  const common = commonAttribute(spec, schemaName, ctx);
  const type = (name) => ({ '@odata.type': `${CRM}${name}AttributeMetadata`, ...common });
  const french = ctx.language === 1036;
  switch (spec.AttributeType) {
    case 'String':
      return clean({ ...type('String'), MaxLength: spec.MaxLength ?? 100, FormatName: { Value: spec.FormatName ?? 'Text' } });
    case 'Memo':
      return clean({ ...type('Memo'), MaxLength: spec.MaxLength ?? 2000, FormatName: { Value: spec.FormatName ?? 'TextArea' } });
    case 'Integer':
      return clean({ ...type('Integer'), MinValue: spec.MinValue ?? -2147483648, MaxValue: spec.MaxValue ?? 2147483647, Format: spec.Format ?? 'None' });
    case 'Decimal':
    case 'Double':
      return clean({ ...type(spec.AttributeType), Precision: spec.Precision ?? 2, MinValue: spec.MinValue ?? -100000000000, MaxValue: spec.MaxValue ?? 100000000000 });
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
          TrueOption: { Value: 1, Label: label(spec.TrueOption ?? (french ? 'Oui' : 'Yes'), ctx.language) },
          FalseOption: { Value: 0, Label: label(spec.FalseOption ?? (french ? 'Non' : 'No'), ctx.language) },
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
    default:
      throw new Error(`AttributeType non géré : ${spec.AttributeType}`);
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
    DisplayName: label(spec.DisplayName, ctx.language),
    DisplayCollectionName: label(spec.DisplayCollectionName, ctx.language),
    Description: label(spec.Description, ctx.language),
    OwnershipType: spec.OwnershipType ?? 'UserOwned',
    IsActivity: false,
    HasActivities: spec.HasActivities ?? false,
    HasNotes: spec.HasNotes ?? false,
    ChangeTrackingEnabled: spec.ChangeTrackingEnabled,
    IsAuditEnabled: managed(spec.IsAuditEnabled),
    IsQuickCreateEnabled: spec.IsQuickCreateEnabled,
    EntityColor: spec.EntityColor,
    Attributes: [{
      ...attributeBody({ spec: { ...primary.spec, AttributeType: 'String', RequiredLevel: primary.spec.RequiredLevel ?? 'ApplicationRequired' }, schemaName: primary.schemaName }, ctx),
      IsPrimaryName: true,
    }],
  });
}

export function keyBody(key, ctx) {
  return { SchemaName: key.schemaName, DisplayName: label(key.spec.DisplayName, ctx.language), KeyAttributes: key.attributes };
}

// --- Plan ---

const quote = (name) => `'${name.replace(/'/g, "''")}'`;

// État actuel dans l'environnement des tables et choix du YAML
async function readEnvironment(dv, model) {
  const tables = new Map();
  for (const table of model.tables) {
    const found = await dv.find(`EntityDefinitions(LogicalName=${quote(table.logicalName)})?$select=LogicalName`
      + '&$expand=Attributes($select=LogicalName,AttributeTypeName,IsCustomAttribute,AttributeOf),Keys($select=LogicalName,EntityKeyIndexStatus)');
    if (found) tables.set(table.logicalName, found);
  }
  const optionSets = new Set();
  const referenced = new Set([...model.optionSets.map((o) => o.name), ...model.tables.flatMap((t) => t.attributes.map((a) => a.optionSet).filter(Boolean))]);
  for (const name of referenced) {
    if (await dv.find(`GlobalOptionSetDefinitions(Name=${quote(name)})?$select=Name`)) optionSets.add(name);
  }
  return { tables, optionSets };
}

async function tableExists(dv, env, logicalName) {
  if (env.tables.has(logicalName)) return true;
  return !!(await dv.find(`EntityDefinitions(LogicalName=${quote(logicalName)})?$select=LogicalName`));
}

// Étapes de création dans l'ordre : choix globaux, tables, colonnes, lookups, clés.
// Chaque étape : { kind, label, table?, run(dv) }. Les écarts non applicables vont dans warnings, les blocages dans errors.
export async function plan(dv, model, ctx) {
  const env = await readEnvironment(dv, model);
  const steps = { optionSet: [], table: [], attribute: [], lookup: [], key: [] };
  const warnings = [];
  const errors = [];
  const post = (path, body) => (d) => d.post(path, body, { solution: ctx.solution });

  for (const set of model.optionSets) {
    if (env.optionSets.has(set.name)) continue;
    steps.optionSet.push({ kind: 'choix global', label: set.name, run: post('GlobalOptionSetDefinitions', optionSetBody(set, ctx)) });
  }
  const createdSets = new Set(steps.optionSet.map((s) => s.label));

  for (const table of model.tables) {
    const existing = env.tables.get(table.logicalName);
    const entityPath = `EntityDefinitions(LogicalName=${quote(table.logicalName)})`;

    if (!existing && !table.isNew) {
      errors.push(`Table '${table.logicalName}' introuvable dans l'environnement (LogicalName désigne une table existante).`);
      continue;
    }
    if (!existing) {
      steps.table.push({ kind: 'table', table: table.logicalName, label: `${table.logicalName} (${table.spec.DisplayName})`, run: post('EntityDefinitions', tableBody(table, ctx)) });
    }

    const current = new Map((existing?.Attributes ?? []).map((a) => [a.LogicalName, a]));
    for (const attr of table.attributes) {
      const found = current.get(attr.logicalName);
      const type = attr.spec.AttributeType;
      if (found) {
        if (found.AttributeTypeName?.Value !== TYPE_NAMES[type]) {
          warnings.push(`${table.logicalName}.${attr.logicalName} : ${found.AttributeTypeName?.Value} dans l'environnement, ${type} dans le YAML (non modifié).`);
        }
        continue;
      }
      const label = `${table.logicalName}.${attr.logicalName} (${type})`;
      if (type === 'Lookup') {
        const known = model.tables.some((t) => t.logicalName === attr.target && (t.isNew || env.tables.has(t.logicalName)));
        if (!known && !(await tableExists(dv, env, attr.target))) {
          errors.push(`${label} : table cible '${attr.target}' introuvable.`);
          continue;
        }
        steps.lookup.push({ kind: 'lookup', table: table.logicalName, label: `${label} → ${attr.target}`, run: post('RelationshipDefinitions', relationshipBody(table, attr, ctx)) });
        continue;
      }
      if (attr.optionSet && !env.optionSets.has(attr.optionSet) && !createdSets.has(attr.optionSet)) {
        errors.push(`${label} : choix global '${attr.optionSet}' introuvable.`);
        continue;
      }
      steps.attribute.push({
        kind: 'colonne',
        table: table.logicalName,
        label,
        run: async (d) => {
          const optionSetId = attr.optionSet
            && (await d.get(`GlobalOptionSetDefinitions(Name=${quote(attr.optionSet)})?$select=MetadataId`)).MetadataId;
          return d.post(`${entityPath}/Attributes`, attributeBody(attr, ctx, optionSetId), { solution: ctx.solution });
        },
      });
    }

    // Colonnes personnalisées de l'environnement absentes du YAML, hors colonnes générées par Dataverse
    // (AttributeOf renseigné, ou <colonne>_base pour une colonne Money)
    const declared = new Set([table.primary?.schemaName.toLowerCase(), ...table.attributes.map((a) => a.logicalName)]);
    for (const a of existing?.Attributes ?? []) {
      const generated = a.AttributeOf || declared.has(a.LogicalName.replace(/_base$/, ''));
      if (a.IsCustomAttribute && !generated && a.LogicalName.startsWith(`${ctx.prefix}_`) && !declared.has(a.LogicalName)) {
        warnings.push(`${table.logicalName}.${a.LogicalName} : présente dans l'environnement, absente du YAML.`);
      }
    }

    const keys = new Map((existing?.Keys ?? []).map((k) => [k.LogicalName, k]));
    for (const key of table.keys) {
      const found = keys.get(key.schemaName.toLowerCase());
      // L'index d'une clé est construit en tâche de fond : un échec n'apparaît qu'ici (doublons dans les données, en général)
      if (found?.EntityKeyIndexStatus === 'Failed') warnings.push(`${table.logicalName}.${found.LogicalName} : création de l'index en échec (voir les tâches système).`);
      if (found) continue;
      steps.key.push({ kind: 'clé', table: table.logicalName, label: `${table.logicalName}.${key.schemaName.toLowerCase()} (${key.attributes.join(', ')})`, run: post(`${entityPath}/Keys`, keyBody(key, ctx)) });
    }
  }

  return {
    steps: Object.values(steps).flat(),
    warnings,
    errors,
    // Pour la publication : tables et choix concernés par au moins une étape
    touched: {
      tables: [...new Set(Object.values(steps).flat().map((s) => s.table).filter(Boolean))],
      optionSets: [...createdSets],
    },
  };
}

export async function publish(dv, { tables, optionSets }) {
  const xml = (tag, items) => (items.length ? `<${tag}s>${items.map((i) => `<${tag}>${i}</${tag}>`).join('')}</${tag}s>` : '');
  await dv.post('PublishXml', { ParameterXml: `<importexportxml>${xml('entity', tables)}${xml('optionset', optionSets)}</importexportxml>` });
}
