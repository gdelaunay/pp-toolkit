// Specs de tables (tables/*.yaml) → plan de création comparé à l'environnement → appels Web API metadata.
// Création, et modification non destructive de l'existant (libellés, longueurs, bornes, niveau requis, options ajoutées).
// Jamais de changement de type ni de suppression : ces écarts sont seulement signalés.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const CRM = 'Microsoft.Dynamics.CRM.';

// AttributeType du YAML → AttributeTypeName renvoyé par Dataverse (comparaison avec l'existant)
const TYPE_NAMES = {
  String: 'StringType', Memo: 'MemoType', Integer: 'IntegerType', Decimal: 'DecimalType', Double: 'DoubleType',
  Money: 'MoneyType', DateTime: 'DateTimeType', Boolean: 'BooleanType', Picklist: 'PicklistType',
  MultiSelectPicklist: 'MultiSelectPicklistType', Lookup: 'LookupType', File: 'FileType', Image: 'ImageType',
};

// SourceType de la Web API : 0 simple, 1 calculée, 2 cumul, 3 formule
const SOURCE_TYPES = { Formula: 3 };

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
    // Colonne formule créée sans formule : elle se saisit ensuite dans le maker
    SourceType: spec.SourceType && SOURCE_TYPES[spec.SourceType],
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
    case 'File':
      return clean({ ...type('File'), MaxSizeInKB: spec.MaxSizeInKB ?? 32768 });
    case 'Image':
      return clean({ ...type('Image'), MaxSizeInKB: spec.MaxSizeInKB ?? 10240, CanStoreFullImage: spec.CanStoreFullImage ?? true, IsPrimaryImage: spec.IsPrimaryImage ?? false });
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

// --- Lecture de l'existant ---

const quote = (name) => `'${name.replace(/'/g, "''")}'`;
const entityPath = (logicalName) => `EntityDefinitions(LogicalName=${quote(logicalName)})`;
const castName = (type) => `${CRM}${type}AttributeMetadata`;
const TABLE_PROPS = ['DisplayName', 'DisplayCollectionName', 'Description', 'OwnershipType', 'HasActivities', 'HasNotes',
  'ChangeTrackingEnabled', 'IsAuditEnabled', 'IsQuickCreateEnabled', 'EntityColor'];

// État actuel dans l'environnement des tables et choix du YAML. Les colonnes sont relues en détail, une requête par type
// (MaxLength, bornes, options… n'existent que sur le type dérivé).
async function readEnvironment(dv, model) {
  const tables = new Map();
  for (const table of model.tables) {
    const found = await dv.find(`${entityPath(table.logicalName)}?$select=LogicalName,${TABLE_PROPS.join(',')}`
      + '&$expand=Attributes($select=LogicalName,AttributeTypeName,IsCustomAttribute,AttributeOf),Keys($select=LogicalName,EntityKeyIndexStatus)');
    if (!found) continue;
    found.details = new Map();
    const types = new Set([table.primary && 'String', ...table.attributes.map((a) => a.spec.AttributeType)].filter(Boolean));
    for (const type of types) {
      const expand = ['Picklist', 'MultiSelectPicklist', 'Boolean'].includes(type) ? '?$expand=OptionSet' : '';
      for (const a of (await dv.get(`${entityPath(table.logicalName)}/Attributes/${castName(type)}${expand}`)).value) found.details.set(a.LogicalName, a);
    }
    tables.set(table.logicalName, found);
  }
  const optionSets = new Map();
  const referenced = new Set([...model.optionSets.map((o) => o.name), ...model.tables.flatMap((t) => t.attributes.map((a) => a.optionSet).filter(Boolean))]);
  for (const name of referenced) {
    const found = await dv.find(`GlobalOptionSetDefinitions(Name=${quote(name)})`);
    if (found) optionSets.set(name, found);
  }
  return { tables, optionSets };
}

async function tableExists(dv, env, logicalName) {
  if (env.tables.has(logicalName)) return true;
  return !!(await dv.find(`${entityPath(logicalName)}?$select=LogicalName`));
}

// --- Écarts entre le YAML et l'existant ---

// Libellé dans la langue de base de l'organisation
const text = (lbl, language) => lbl?.LocalizedLabels?.find((l) => l.LanguageCode === language)?.Label ?? lbl?.UserLocalizedLabel?.Label;
const show = (v) => (typeof v === 'string' ? `"${v}"` : String(v));

// Propriétés comparées, seulement si elles sont écrites dans le YAML (absente : la valeur actuelle est gardée).
// kind : label (texte localisé), managed ({ Value }), plain. loss : sens qui peut rendre des données existantes invalides.
const COLUMN_PROPS = [
  { name: 'DisplayName', kind: 'label' },
  { name: 'Description', kind: 'label' },
  { name: 'RequiredLevel', kind: 'managed' },
  { name: 'IsAuditEnabled', kind: 'managed' },
  { name: 'MaxLength', kind: 'plain', loss: (from, to) => to < from },
  { name: 'MinValue', kind: 'plain', loss: (from, to) => to > from },
  { name: 'MaxValue', kind: 'plain', loss: (from, to) => to < from },
  { name: 'Precision', kind: 'plain', loss: (from, to) => to < from },
];
const TABLE_PROPS_UPDATABLE = [
  { name: 'DisplayName', kind: 'label' },
  { name: 'DisplayCollectionName', kind: 'label' },
  { name: 'Description', kind: 'label' },
  { name: 'IsAuditEnabled', kind: 'managed' },
  { name: 'ChangeTrackingEnabled', kind: 'plain' },
  { name: 'IsQuickCreateEnabled', kind: 'plain' },
  { name: 'EntityColor', kind: 'plain' },
  // Activation seulement : une désactivation est refusée par Dataverse (relations déjà créées)
  { name: 'HasNotes', kind: 'plain', enableOnly: true },
  { name: 'HasActivities', kind: 'plain', enableOnly: true },
];
// Écarts signalés mais jamais appliqués
const COLUMN_FIXED = ['FormatName', 'Format', 'DateTimeBehavior', 'PrecisionSource'];
const TABLE_FIXED = ['OwnershipType'];

function readValue(current, { name, kind }, language) {
  if (kind === 'label') return text(current[name], language);
  if (kind === 'managed') return current[name]?.Value;
  return current[name];
}

function diff(spec, current, props, language) {
  return props
    .filter((p) => spec[p.name] !== undefined && readValue(current, p, language) !== spec[p.name])
    .map((p) => {
      const from = readValue(current, p, language);
      return { ...p, from, to: spec[p.name], loss: from !== undefined && !!p.loss?.(from, spec[p.name]) };
    });
}

// Écarts non applicables : [nom, valeur actuelle, valeur du YAML]
function fixedDiff(spec, current, names) {
  return names
    .filter((name) => spec[name] !== undefined && (current[name]?.Value ?? current[name]) !== spec[name])
    .map((name) => [name, current[name]?.Value ?? current[name], spec[name]]);
}

// Corps du PUT : la définition actuelle complète, avec les propriétés modifiées
function updatedBody(current, changes, type, language) {
  const { '@odata.context': _, OptionSet, GlobalOptionSet, Attributes, Keys, details, ...body } = current;
  body['@odata.type'] = type;
  for (const c of changes) {
    if (c.kind === 'label') body[c.name] = label(c.to, language);
    else if (c.kind === 'managed') body[c.name] = { ...current[c.name], Value: c.to };
    else body[c.name] = c.to;
  }
  return body;
}

const describe = (changes) => changes.map((c) => `${c.name} ${c.from === undefined ? '∅' : show(c.from)} → ${show(c.to)}`).join(', ');

// Options du YAML face aux options existantes : reconnues par Value si elle est donnée, sinon par libellé.
// Nouvelle option : Value du YAML, ou prochaine valeur libre. L'ordre du YAML ne compte pas.
function optionDiff(list, current, { optionPrefix, language }) {
  const existing = current.map((o) => ({ value: o.Value, label: text(o.Label, language), description: text(o.Description, language), color: o.Color ?? undefined }));
  let next = Math.max(optionPrefix * 10000 - 1, ...existing.map((o) => o.value));
  const matched = new Set();
  const inserts = [];
  const updates = [];
  for (const option of list) {
    const o = typeof option === 'string' ? { Label: option } : option;
    const found = o.Value !== undefined
      ? existing.find((e) => e.value === o.Value)
      : existing.find((e) => e.label === o.Label && !matched.has(e));
    if (!found) {
      const value = o.Value ?? ++next;
      next = Math.max(next, value);
      inserts.push({ Value: value, Label: o.Label, Description: o.Description, Color: o.Color });
      continue;
    }
    matched.add(found);
    const changed = ['Label', 'Description', 'Color'].filter((k) => o[k] !== undefined && o[k] !== found[k.toLowerCase()]);
    if (changed.length) updates.push({ Value: found.value, from: found.label, ...Object.fromEntries(changed.map((k) => [k, o[k]])) });
  }
  const orphans = existing.filter((e) => !matched.has(e)).map((e) => `${show(e.label)} (${e.value})`);
  return { inserts, updates, orphans };
}

// Étapes InsertOptionValue / UpdateOptionValue. target : { OptionSetName } (choix global) ou { EntityLogicalName, AttributeLogicalName }
function optionSteps({ inserts, updates }, target, where, ctx, owner) {
  const lbl = (t) => label(t, ctx.language);
  const steps = inserts.map((o) => ({
    kind: 'option', op: '+', ...owner, label: `${where} : ${show(o.Label)} (${o.Value})`,
    run: (d) => d.post('InsertOptionValue', clean({ ...target, Value: o.Value, Label: lbl(o.Label), Description: lbl(o.Description), Color: o.Color, SolutionUniqueName: ctx.solution })),
  }));
  for (const o of updates) {
    const change = [o.Label && `${show(o.from)} → ${show(o.Label)}`, o.Description && 'description', o.Color && 'couleur'].filter(Boolean).join(', ');
    steps.push({
      kind: 'option', op: '~', ...owner, label: `${where} : ${o.Value} ${change}`,
      run: (d) => d.post('UpdateOptionValue', clean({ ...target, Value: o.Value, Label: lbl(o.Label), Description: lbl(o.Description), Color: o.Color, MergeLabels: true, SolutionUniqueName: ctx.solution })),
    });
  }
  return steps;
}

// Modifications d'une colonne personnalisée existante : propriétés (PUT de la définition), options, libellés Oui / Non
function updateColumn(table, attr, current, ctx, warnings) {
  const { spec } = attr;
  const name = `${table.logicalName}.${attr.logicalName}`;
  const owner = { table: table.logicalName };
  const steps = [];
  for (const [prop, now, wanted] of fixedDiff(spec, current, COLUMN_FIXED)) {
    warnings.push(`${name} : ${prop} ${show(now)} dans l'environnement, ${show(wanted)} dans le YAML (non modifié).`);
  }
  const formula = current.SourceType === SOURCE_TYPES.Formula;
  if (formula !== !!spec.SourceType) warnings.push(`${name} : ${formula ? 'colonne formule' : 'colonne simple'} dans l'environnement (non modifiée).`);

  const changes = diff(spec, current, COLUMN_PROPS, ctx.language);
  for (const c of changes.filter((c) => c.loss)) warnings.push(`${name} : ${c.name} ${c.from} → ${c.to}, perte de données possible.`);
  if (changes.length) {
    const path = `${entityPath(table.logicalName)}/Attributes(LogicalName=${quote(attr.logicalName)})`;
    steps.push({
      kind: 'colonne', op: '~', ...owner, label: `${name} : ${describe(changes)}`,
      run: (d) => d.put(path, updatedBody(current, changes, castName(spec.AttributeType), ctx.language), { solution: ctx.solution }),
    });
  }

  const target = { EntityLogicalName: table.logicalName, AttributeLogicalName: attr.logicalName };
  if (spec.Options && current.OptionSet && !current.OptionSet.IsGlobal) {
    const options = optionDiff(spec.Options, current.OptionSet.Options, ctx);
    steps.push(...optionSteps(options, target, name, ctx, owner));
    for (const o of options.orphans) warnings.push(`${name} : option ${o} présente dans l'environnement, absente du YAML (non supprimée).`);
  }
  if (spec.AttributeType === 'Boolean' && current.OptionSet) {
    const updates = [[1, spec.TrueOption, current.OptionSet.TrueOption], [0, spec.FalseOption, current.OptionSet.FalseOption]]
      .filter(([, wanted, now]) => wanted !== undefined && wanted !== text(now?.Label, ctx.language))
      .map(([value, wanted, now]) => ({ Value: value, from: text(now?.Label, ctx.language), Label: wanted }));
    steps.push(...optionSteps({ inserts: [], updates }, target, name, ctx, owner));
  }
  return steps;
}

// --- Plan ---

// Étapes dans l'ordre : choix globaux, tables, colonnes, lookups, clés, puis modifications de l'existant.
// Chaque étape : { kind, op (+ création, ~ modification), label, table?, optionSet?, run(dv) }.
// Les écarts non applicables vont dans warnings, les blocages dans errors.
export async function plan(dv, model, ctx) {
  const env = await readEnvironment(dv, model);
  const steps = { optionSet: [], table: [], attribute: [], lookup: [], key: [], update: [] };
  const warnings = [];
  const errors = [];
  const post = (path, body) => (d) => d.post(path, body, { solution: ctx.solution });

  for (const set of model.optionSets) {
    const current = env.optionSets.get(set.name);
    if (!current) {
      steps.optionSet.push({ kind: 'choix global', op: '+', optionSet: set.name, label: set.name, run: post('GlobalOptionSetDefinitions', optionSetBody(set, ctx)) });
      continue;
    }
    const owner = { optionSet: set.name };
    const changes = diff(set.spec, current, [{ name: 'DisplayName', kind: 'label' }, { name: 'Description', kind: 'label' }], ctx.language);
    if (changes.length) {
      steps.update.push({
        kind: 'choix global', op: '~', ...owner, label: `${set.name} : ${describe(changes)}`,
        run: (d) => d.put(`GlobalOptionSetDefinitions(${current.MetadataId})`, updatedBody(current, changes, `${CRM}OptionSetMetadata`, ctx.language), { solution: ctx.solution }),
      });
    }
    const options = optionDiff(set.spec.Options, current.Options, ctx);
    steps.update.push(...optionSteps(options, { OptionSetName: set.name }, set.name, ctx, owner));
    for (const o of options.orphans) warnings.push(`${set.name} : option ${o} présente dans l'environnement, absente du YAML (non supprimée).`);
  }
  const createdSets = new Set(steps.optionSet.map((s) => s.label));

  for (const table of model.tables) {
    const existing = env.tables.get(table.logicalName);
    const path = entityPath(table.logicalName);

    if (!existing && !table.isNew) {
      errors.push(`Table '${table.logicalName}' introuvable dans l'environnement (LogicalName désigne une table existante).`);
      continue;
    }
    if (!existing) {
      steps.table.push({ kind: 'table', op: '+', table: table.logicalName, label: `${table.logicalName} (${table.spec.DisplayName})`, run: post('EntityDefinitions', tableBody(table, ctx)) });
    } else if (table.isNew) {
      for (const [prop, now, wanted] of fixedDiff(table.spec, existing, TABLE_FIXED)) {
        warnings.push(`${table.logicalName} : ${prop} ${show(now)} dans l'environnement, ${show(wanted)} dans le YAML (non modifié).`);
      }
      const all = diff(table.spec, existing, TABLE_PROPS_UPDATABLE, ctx.language);
      const changes = all.filter((c) => !(c.enableOnly && !c.to));
      for (const c of all.filter((c) => !changes.includes(c))) {
        warnings.push(`${table.logicalName} : ${c.name} true dans l'environnement, false dans le YAML (non désactivable).`);
      }
      if (changes.length) {
        steps.update.push({
          kind: 'table', op: '~', table: table.logicalName, label: `${table.logicalName} : ${describe(changes)}`,
          run: async (d) => d.put(path, updatedBody(await d.get(path), changes, `${CRM}EntityMetadata`, ctx.language), { solution: ctx.solution }),
        });
      }
    }

    const current = new Map((existing?.Attributes ?? []).map((a) => [a.LogicalName, a]));
    // Le nom principal se compare comme une colonne texte
    const primary = table.primary && { spec: { ...table.primary.spec, AttributeType: 'String' }, schemaName: table.primary.schemaName, logicalName: table.primary.schemaName.toLowerCase() };
    for (const attr of [primary, ...table.attributes].filter(Boolean)) {
      const found = current.get(attr.logicalName);
      const type = attr.spec.AttributeType;
      const name = `${table.logicalName}.${attr.logicalName}`;
      if (found) {
        if (found.AttributeTypeName?.Value !== TYPE_NAMES[type]) {
          warnings.push(`${name} : ${found.AttributeTypeName?.Value} dans l'environnement, ${type} dans le YAML (non modifié).`);
        } else if (!found.IsCustomAttribute) {
          warnings.push(`${name} : colonne standard (non modifiée).`);
        } else {
          steps.update.push(...updateColumn(table, attr, existing.details.get(attr.logicalName), ctx, warnings));
        }
        continue;
      }
      if (attr === primary) continue;
      const label = `${name} (${type}${attr.spec.SourceType ? ', formule' : ''})`;
      if (type === 'Lookup') {
        const known = model.tables.some((t) => t.logicalName === attr.target && (t.isNew || env.tables.has(t.logicalName)));
        if (!known && !(await tableExists(dv, env, attr.target))) {
          errors.push(`${label} : table cible '${attr.target}' introuvable.`);
          continue;
        }
        steps.lookup.push({ kind: 'lookup', op: '+', table: table.logicalName, label: `${label} → ${attr.target}`, run: post('RelationshipDefinitions', relationshipBody(table, attr, ctx)) });
        continue;
      }
      if (attr.optionSet && !env.optionSets.has(attr.optionSet) && !createdSets.has(attr.optionSet)) {
        errors.push(`${label} : choix global '${attr.optionSet}' introuvable.`);
        continue;
      }
      steps.attribute.push({
        kind: 'colonne',
        op: '+',
        table: table.logicalName,
        label,
        run: async (d) => {
          const optionSetId = attr.optionSet
            && (await d.get(`GlobalOptionSetDefinitions(Name=${quote(attr.optionSet)})?$select=MetadataId`)).MetadataId;
          return d.post(`${path}/Attributes`, attributeBody(attr, ctx, optionSetId), { solution: ctx.solution });
        },
      });
    }

    // Colonnes personnalisées de l'environnement absentes du YAML, hors colonnes générées par Dataverse
    // (AttributeOf renseigné, <colonne>_base pour une colonne Money, <colonne>id pour une colonne Image)
    const declared = new Set([table.primary?.schemaName.toLowerCase(), ...table.attributes.map((a) => a.logicalName)]);
    const images = new Set(table.attributes.filter((a) => a.spec.AttributeType === 'Image').map((a) => `${a.logicalName}id`));
    for (const a of existing?.Attributes ?? []) {
      const generated = a.AttributeOf || images.has(a.LogicalName) || declared.has(a.LogicalName.replace(/_base$/, ''));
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
      steps.key.push({ kind: 'clé', op: '+', table: table.logicalName, label: `${table.logicalName}.${key.schemaName.toLowerCase()} (${key.attributes.join(', ')})`, run: post(`${path}/Keys`, keyBody(key, ctx)) });
    }
  }

  const all = Object.values(steps).flat();
  return {
    steps: all,
    warnings,
    errors,
    // Pour la publication : tables et choix globaux concernés par au moins une étape
    touched: {
      tables: [...new Set(all.map((s) => s.table).filter(Boolean))],
      optionSets: [...new Set(all.map((s) => s.optionSet).filter(Boolean))],
    },
  };
}

export async function publish(dv, { tables, optionSets }) {
  const xml = (tag, items) => (items.length ? `<${tag}s>${items.map((i) => `<${tag}>${i}</${tag}>`).join('')}</${tag}s>` : '');
  await dv.post('PublishXml', { ParameterXml: `<importexportxml>${xml('entity', tables)}${xml('optionset', optionSets)}</importexportxml>` });
}
