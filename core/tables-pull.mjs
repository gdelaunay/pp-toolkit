// pp tables pull : environnement → tables/*.yaml. Les YAML sont modifiés sur place (commentaires et mise en forme gardés) :
// valeurs alignées sur l'environnement, éléments ajoutés dans le maker ajoutés, éléments supprimés retirés.
// Une propriété égale à son défaut n'est pas écrite (mais une valeur par défaut déjà écrite est gardée).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Document, parseDocument } from 'yaml';
import {
  CASCADE_DEFAULTS, SOURCE_TYPES, TABLE_PROPS, YAML_TYPES, booleanDefaults, columnProps, customColumns, defaultManyToMany, defaultRelationship,
  envLabel, envOptions, envValue, labelMap, manyToManyOwners, matchOptions, naming, ownedManyToMany, readEnvironment, readTable, resolveSpecs,
  specFiles, yamlLabel,
} from './tables.mjs';
import { schemaErrors } from './yaml-schema.mjs';
import { tr } from './i18n.mjs';

// Merge n'est pas récupéré : Dataverse impose Cascade vers certaines tables (account…), quelle que soit la demande
const CASCADE_KEYS = Object.keys(CASCADE_DEFAULTS).filter((k) => k !== 'Merge');
const cascadeOf = (v) => Object.fromEntries(CASCADE_KEYS.map((k) => [k, v?.[k] ?? CASCADE_DEFAULTS[k]]));
const LABEL_KEYS =new Set(['DisplayName', 'DisplayCollectionName', 'Description', 'TrueOption', 'FalseOption', 'Label']);
const json = (v) => JSON.stringify(v);

// --- Spec voulue, déduite de l'environnement (forme du YAML, sans les valeurs par défaut) ---

function desiredColumn(detail, table, ctx, n) {
  const type = YAML_TYPES[detail.AttributeTypeName?.Value];
  if (!type) return { skip: tr`type ${detail.AttributeTypeName?.Value} non géré` };
  if (detail.SourceType === 1 || detail.SourceType === 2) return { skip: tr`colonne ${detail.SourceType === 1 ? tr`calculée` : tr`cumul`} non gérée` };
  const spec = { SchemaName: n.bare(detail.SchemaName), AttributeType: type, DisplayName: yamlLabel(envLabel(detail.DisplayName), ctx) };
  if (detail.SourceType === SOURCE_TYPES.Formula) {
    if (!detail.FormulaDefinition) return { skip: tr`colonne formule sans formule (à saisir dans le maker, ou Formula à écrire dans le YAML)` };
    spec.Formula = detail.FormulaDefinition;
  }
  if (type === 'Money') {
    if (detail.PrecisionSource === 0) spec.Precision = detail.Precision;
    if (detail.PrecisionSource === 1) spec.PrecisionSource = 1;
  }
  for (const p of columnProps(spec)) {
    if (p.name === 'DisplayName' || (type === 'Money' && ['Precision', 'PrecisionSource'].includes(p.name))) continue;
    const value = envValue(detail, p);
    if (p.kind === 'label') spec[p.name] = yamlLabel(value, ctx);
    // Sans défaut (IsPrimaryImage) : écrit seulement s'il est activé
    else if (value !== undefined && value !== p.default && !(p.default === undefined && value === false)) spec[p.name] = value;
  }
  if (type === 'Boolean') {
    const defaults = booleanDefaults(ctx);
    ['TrueOption', 'FalseOption'].forEach((key, i) => {
      const value = envLabel(detail.OptionSet?.[key]?.Label);
      if (json(value) !== json({ [ctx.language]: defaults[i] })) spec[key] = yamlLabel(value, ctx);
    });
  }
  if (type === 'Picklist' || type === 'MultiSelectPicklist') {
    const set = detail.OptionSet;
    if (set?.IsGlobal) spec.GlobalOptionSet = n.ours(set.Name) ? n.bare(set.Name) : set.Name;
    else spec.Options = envOptions(set?.Options ?? []).map((o) => yamlOption(o, ctx));
  }
  if (type === 'Lookup') {
    const rel = table.ManyToOneRelationships.find((r) => r.ReferencingAttribute === detail.LogicalName);
    if (!rel) return { skip: tr`relation introuvable` };
    spec.Targets = [n.ours(rel.ReferencedEntity) ? n.bare(rel.ReferencedEntity) : rel.ReferencedEntity];
    if (rel.SchemaName.toLowerCase() !== defaultRelationship(ctx.prefix, table.LogicalName, detail.LogicalName, rel.ReferencedEntity).toLowerCase()) {
      spec.RelationshipSchemaName = n.bare(rel.SchemaName);
    }
    const cascade = Object.fromEntries(CASCADE_KEYS
      .filter((k) => rel.CascadeConfiguration[k] !== CASCADE_DEFAULTS[k])
      .map((k) => [k, rel.CascadeConfiguration[k]]));
    if (Object.keys(cascade).length) spec.CascadeConfiguration = cascade;
  }
  return clean(spec);
}

function yamlOption(o, ctx) {
  const lbl = yamlLabel(o.label, ctx);
  const description = yamlLabel(o.description, ctx);
  return description || o.color ? clean({ Label: lbl, Description: description, Color: o.color }) : lbl;
}

// Option du YAML écrite en map ({ Label, Value, Color… }) plutôt qu'en libellé seul
const isOption = (v) => typeof v === 'object' && v !== null && 'Label' in v;
const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

function desiredPrimary(table, ctx, n) {
  const detail = table.details.get(table.PrimaryNameAttribute);
  const spec = {
    SchemaName: n.bare(detail.SchemaName),
    DisplayName: yamlLabel(envLabel(detail.DisplayName), ctx),
    Description: yamlLabel(envLabel(detail.Description), ctx),
  };
  if (detail.MaxLength !== 100) spec.MaxLength = detail.MaxLength;
  if (detail.AutoNumberFormat) spec.AutoNumberFormat = detail.AutoNumberFormat;
  if (detail.RequiredLevel?.Value !== 'ApplicationRequired') spec.RequiredLevel = detail.RequiredLevel?.Value;
  return clean(spec);
}

// Colonnes et clés de l'environnement gérées par le YAML : colonnes personnalisées du préfixe du publisher.
// Clés : libellé obligatoire dans le YAML, mais parfois absent de l'environnement (clé en cours de création) :
// le nom sert alors de libellé à une nouvelle clé, et le libellé du YAML n'est pas effacé (unlabeled).
function desiredParts(table, ctx, n, warnings) {
  const columns = new Map();
  for (const a of customColumns(table)) {
    if (!n.ours(a.LogicalName)) continue;
    const spec = desiredColumn(table.details.get(a.LogicalName) ?? a, table, ctx, n);
    if (spec.skip) warnings.push(tr`${table.LogicalName}.${a.LogicalName} : ${spec.skip}, ignorée.`);
    else columns.set(a.LogicalName, spec);
  }
  const schemaNames = new Map(table.Attributes.map((a) => [a.LogicalName, a.SchemaName]));
  const ourKeys = table.Keys.filter((k) => n.ours(k.SchemaName));
  const unlabeled = new Set();
  const keys = new Map(ourKeys.map((k) => {
    const id = k.SchemaName.toLowerCase();
    const label = yamlLabel(envLabel(k.DisplayName), ctx);
    if (!label) unlabeled.add(id);
    return [id, {
      SchemaName: n.bare(k.SchemaName),
      DisplayName: label ?? n.bare(k.SchemaName),
      KeyAttributes: k.KeyAttributes.map((c) => n.bare(schemaNames.get(c) ?? c)),
    }];
  }));
  // Index en cours de construction (Pending, InProgress) : la clé n'est pas encore stable, le YAML n'est pas modifié
  const building = new Set(ourKeys.filter((k) => k.EntityKeyIndexStatus && !['Active', 'Failed'].includes(k.EntityKeyIndexStatus)).map((k) => k.SchemaName.toLowerCase()));
  return { columns, keys, unlabeled, building };
}

// Relations N:N rattachées à la table (voir ownedManyToMany), sous la forme du YAML, par nom logique
function desiredManyToMany(table, ctx, n, scope) {
  return new Map(ownedManyToMany(table, scope.inModel, scope.owners, n.ours).map((r) => {
    const other = r.Entity1LogicalName === table.LogicalName ? r.Entity2LogicalName : r.Entity1LogicalName;
    const spec = { Target: n.ours(other) ? n.bare(other) : other };
    if (r.SchemaName.toLowerCase() !== defaultManyToMany(ctx.prefix, table.LogicalName, other).toLowerCase()) spec.SchemaName = n.bare(r.SchemaName);
    return [r.SchemaName.toLowerCase(), spec];
  }));
}

function desiredTable(table, ctx, n) {
  // Table standard ou d'un autre publisher : complétée par LogicalName (colonnes et clés seulement)
  if (!table.IsCustomEntity || !n.ours(table.LogicalName)) return { LogicalName: table.LogicalName };
  const spec = { SchemaName: n.bare(table.SchemaName) };
  for (const p of TABLE_PROPS) {
    const value = envValue(table, p);
    if (p.kind === 'label') spec[p.name] = yamlLabel(value, ctx);
    else if (value !== undefined && value !== p.default) spec[p.name] = value;
  }
  spec.PrimaryName = desiredPrimary(table, ctx, n);
  return clean(spec);
}

const defaultsOf = (props) => Object.fromEntries(props.filter((p) => p.default !== undefined).map((p) => [p.name, p.default]));

function columnDefaults(spec, ctx) {
  const [yes, no] = booleanDefaults(ctx);
  return { ...defaultsOf(columnProps(spec)), TrueOption: yes, FalseOption: no, CascadeConfiguration: {} };
}

// --- Réconciliation d'un nœud YAML avec la spec voulue ---

function writer(doc, file, ctx, n, report) {
  const js = (node) => (node?.toJS ? node.toJS(doc) : node);
  const node = (value) => doc.createNode(value, { flow: true });

  // Égalité au sens du YAML (libellés dans toutes les langues, références avec ou sans préfixe…)
  function same(key, a, b) {
    if (a === undefined || b === undefined) return a === b;
    if (LABEL_KEYS.has(key)) return json(labelMap(a, ctx)) === json(labelMap(b, ctx));
    if (key === 'CascadeConfiguration') return json(cascadeOf(a)) === json(cascadeOf(b));
    const ref = (v) => n.withPrefix(String(v)).toLowerCase();
    // Dataverse renvoie les colonnes d'une clé dans l'ordre alphabétique : l'ordre du YAML est gardé
    if (key === 'KeyAttributes') return json(a.map(ref).sort()) === json(b.map(ref).sort());
    if (key === 'Targets') return json(a.map(ref)) === json(b.map(ref));
    if (key === 'Target') return ref(a) === ref(b);
    if (['GlobalOptionSet', 'RelationshipSchemaName', 'SchemaName'].includes(key)) return ref(a) === ref(b);
    return json(a) === json(b);
  }
  const show = (key, v) => {
    if (v === undefined) return '∅';
    if (LABEL_KEYS.has(key)) return json(yamlLabel(labelMap(v, ctx), ctx));
    return json(v);
  };

  // Propriétés simples d'un map (les listes et sous-maps sont traités à part : skip)
  function map(target, desired, { defaults = {}, skip = [] }, where) {
    const keys = new Set([...Object.keys(desired), ...target.items.map((p) => js(p.key))]);
    for (const key of keys) {
      if (skip.includes(key)) continue;
      const now = js(target.get(key, true));
      const wanted = desired[key];
      if (wanted === undefined) {
        if (now === undefined || (key in defaults && same(key, now, defaults[key]))) continue;
        target.delete(key);
        report('~', file, tr`${where} : ${key} ${show(key, now)} → ∅ (défaut)`);
      } else if (!same(key, now, wanted)) {
        target.set(key, node(wanted));
        report('~', file, `${where} : ${key} ${show(key, now)} → ${show(key, wanted)}`);
      }
    }
  }

  // Liste d'éléments identifiés par un nom : retirés, mis à jour ou ajoutés
  function list(parent, key, desired, idOf, update, where) {
    let seq = parent.get(key, true);
    if (!seq && !desired.size) return;
    if (!seq) {
      parent.set(key, doc.createNode([]));
      seq = parent.get(key, true);
    }
    const seen = new Set();
    seq.items = seq.items.filter((item) => {
      const id = idOf(js(item));
      const wanted = desired.get(id);
      if (!wanted) {
        report('-', file, `${where} : ${js(item.get?.('SchemaName', true) ?? item.get?.('Name', true)) ?? id}`);
        return false;
      }
      seen.add(id);
      update(item, wanted);
      return true;
    });
    for (const [id, wanted] of desired) {
      if (seen.has(id)) continue;
      seq.items.push(node(wanted));
      report('+', file, `${where} : ${wanted.SchemaName ?? wanted.Name ?? id}`);
    }
  }

  // Options : reconnues comme au plan (Value, sinon libellé) ; une Value écrite est gardée
  function options(parent, current, where) {
    const seq = parent.get('Options', true);
    const items = seq.items.map(js);
    const { pairs, orphans } = matchOptions(items, current, ctx);
    const kept = [];
    seq.items.forEach((item, i) => {
      const [o, found] = pairs[i];
      if (!found) {
        report('-', file, tr`${where} : option ${show('Label', o.Label)}`);
        return;
      }
      let wanted = yamlOption(found, ctx);
      if (o.Value !== undefined) wanted = { ...(isOption(wanted) ? wanted : { Label: wanted }), Value: o.Value };
      const want = isOption(wanted) ? wanted : { Label: wanted };
      const changed = !same('Label', o.Label, want.Label) || !same('Description', o.Description, want.Description) || (o.Color ?? null) !== (want.Color ?? null);
      if (changed) report('~', file, tr`${where} : option ${show('Label', o.Label)} → ${show('Label', want.Label)}`);
      kept.push(changed ? node(wanted) : item);
    });
    seq.items = kept;
    for (const e of orphans) {
      seq.items.push(node(yamlOption(e, ctx)));
      report('+', file, tr`${where} : option ${show('Label', yamlLabel(e.label, ctx))} (${e.value})`);
    }
  }

  return { js, map, list, options };
}

// Met à jour le nœud d'une table du YAML d'après l'environnement
// scope : { inModel, owners } pour rattacher les relations N:N, model : table résolue du YAML
function pullTable(w, target, table, ctx, n, warnings, scope, model) {
  const where = table.LogicalName;
  const desired = desiredTable(table, ctx, n);
  w.map(target, desired, { defaults: defaultsOf(TABLE_PROPS), skip: ['SchemaName', 'LogicalName', 'PrimaryName', 'Attributes', 'Keys', 'ManyToMany'] }, where);
  if (desired.PrimaryName) {
    const primary = target.get('PrimaryName', true);
    if (primary) w.map(primary, desired.PrimaryName, { defaults: { MaxLength: 100, RequiredLevel: 'ApplicationRequired', AutoNumberFormat: null }, skip: ['SchemaName'] }, tr`${where} (nom principal)`);
  }

  const { columns, keys, unlabeled, building } = desiredParts(table, ctx, n, warnings);
  w.list(target, 'Attributes', columns, (a) => n.withPrefix(a.SchemaName).toLowerCase(), (item, wanted) => {
    const logical = n.withPrefix(w.js(item.get('SchemaName', true))).toLowerCase();
    const at = `${where}.${logical}`;
    if (w.js(item.get('AttributeType', true)) !== wanted.AttributeType) {
      warnings.push(tr`${at} : ${wanted.AttributeType} dans l'environnement, ${w.js(item.get('AttributeType', true))} dans le YAML (non modifié).`);
      return;
    }
    w.map(item, wanted, { defaults: columnDefaults(wanted, ctx), skip: ['SchemaName', 'AttributeType', 'Options'] }, at);
    const detail = table.details.get(logical);
    // Choix local ↔ global : la liste d'options est remplacée ou retirée d'un bloc
    if (wanted.Options && item.get('Options', true)) w.options(item, envOptions(detail.OptionSet.Options), at);
    else if (wanted.Options) w.map(item, { Options: wanted.Options }, { skip: [...item.items.map((p) => w.js(p.key)).filter((k) => k !== 'Options')] }, at);
    else if (item.has('Options')) w.map(item, {}, { skip: [...item.items.map((p) => w.js(p.key)).filter((k) => k !== 'Options')] }, at);
  }, where);
  w.list(target, 'Keys', keys, (k) => n.withPrefix(k.SchemaName).toLowerCase(), (item, wanted) => {
    const id = n.withPrefix(wanted.SchemaName).toLowerCase();
    if (building.has(id)) {
      warnings.push(tr`${where}.${id} : index de la clé en cours de construction, clé non relue (relance pp tables pull plus tard).`);
      return;
    }
    w.map(item, wanted, { skip: ['SchemaName', ...(unlabeled.has(id) ? ['DisplayName'] : [])] }, `${where}.${wanted.SchemaName}`);
  }, tr`${where} (clés)`);
  // Une relation du YAML est identifiée par son nom résolu (donné, ou par défaut d'après la cible)
  const relId = (m) => model.manyToMany.find((r) => r.spec.Target === m.Target && r.spec.SchemaName === m.SchemaName)?.schemaName.toLowerCase();
  w.list(target, 'ManyToMany', desiredManyToMany(table, ctx, n, scope), relId, (item, wanted) => {
    const id = relId(w.js(item));
    w.map(item, wanted, { defaults: { SchemaName: n.bare(id) } }, `${where} (N:N ${id})`);
  }, tr`${where} (relations N:N)`);
}

// Spec complète d'une table absente du YAML, pour un nouveau fichier
function newTableSpec(table, ctx, n, warnings, scope) {
  const { columns, keys } = desiredParts(table, ctx, n, warnings);
  const relations = [...desiredManyToMany(table, ctx, n, scope).values()];
  return clean({
    ...desiredTable(table, ctx, n),
    Attributes: columns.size ? [...columns.values()] : undefined,
    Keys: keys.size ? [...keys.values()] : undefined,
    ManyToMany: relations.length ? relations : undefined,
  });
}

// Style des specs : { a: b } mais [a, b]. La lib yaml n'a qu'une option pour les deux : on retire après coup
// les espaces intérieurs des listes en ligne, hors chaînes entre guillemets et commentaires
export function unpadSequences(text) {
  let out = '';
  let quote = null;
  let comment = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\n') comment = false;
    else if (!comment && quote && c === quote) {
      // '' dans une chaîne entre apostrophes : apostrophe échappée, la chaîne continue
      if (quote === "'" && text[i + 1] === "'") {
        out += c + c;
        i++;
        continue;
      }
      quote = null;
    }
    // Un guillemet n'ouvre une chaîne qu'en début de valeur (Date d'échéance n'en est pas une)
    else if (!comment && !quote && (c === '"' || c === "'") && /(^|[\n:,[{-])\s*$/.test(out.slice(-20))) quote = c;
    else if (!comment && !quote && c === '#' && /\s/.test(text[i - 1] ?? '\n')) comment = true;
    else if (!comment && !quote && c === '[' && text[i + 1] === ' ') {
      out += c;
      i++;
      continue;
    } else if (!comment && !quote && c === ' ' && text[i + 1] === ']') continue;
    out += c;
  }
  return out;
}

// requested : tables à ajouter au YAML (nom logique, avec ou sans préfixe)
export async function pull(dv, project, ctx, { requested = [] } = {}) {
  const n = naming(ctx.prefix);
  const changes = [];
  const warnings = [];
  const report = (op, file, label) => changes.push({ op, file, label });

  const docs = new Map(specFiles(project).map((file) => [file, parseDocument(readFileSync(file, 'utf8'))]));
  const model = resolveSpecs([...docs].map(([file, doc]) => ({ file, data: doc.toJS() ?? {} })), ctx);
  const env = await readEnvironment(dv, model);
  const writers = new Map([...docs].map(([file, doc]) => [file, writer(doc, file, ctx, n, report)]));
  const removed = [];
  const owners = manyToManyOwners(model);
  const inModel = (name) => model.tables.some((t) => t.logicalName === name);

  for (const set of model.optionSets) {
    const doc = docs.get(set.source.file);
    const target = doc.getIn(['GlobalOptionSets', set.source.index], true);
    const current = env.optionSets.get(set.name);
    if (!current) {
      removed.push([doc, 'GlobalOptionSets', target]);
      report('-', set.source.file, tr`choix global ${set.name}`);
      continue;
    }
    const w = writers.get(set.source.file);
    w.map(target, clean({ DisplayName: yamlLabel(envLabel(current.DisplayName), ctx), Description: yamlLabel(envLabel(current.Description), ctx) }), { skip: ['Name', 'Options'] }, set.name);
    w.options(target, envOptions(current.Options), set.name);
  }

  for (const table of model.tables) {
    const doc = docs.get(table.source.file);
    const target = doc.getIn(['Tables', table.source.index], true);
    const current = env.tables.get(table.logicalName);
    if (!current) {
      if (table.isNew) {
        removed.push([doc, 'Tables', target]);
        report('-', table.source.file, tr`table ${table.logicalName}`);
      } else {
        warnings.push(tr`Table '${table.logicalName}' introuvable dans l'environnement (non retirée du YAML).`);
      }
      continue;
    }
    pullTable(writers.get(table.source.file), target, current, ctx, n, warnings, { inModel, owners }, table);
  }
  for (const [doc, key, target] of removed) {
    const seq = doc.get(key, true);
    seq.items = seq.items.filter((item) => item !== target);
  }

  // Tables demandées absentes du YAML : un fichier chacune
  const created = [];
  for (const name of requested) {
    const candidates = [name.toLowerCase(), n.withPrefix(name).toLowerCase()];
    if (model.tables.some((t) => candidates.includes(t.logicalName))) continue;
    const table = await readTable(dv, name.toLowerCase()) ?? await readTable(dv, n.withPrefix(name).toLowerCase());
    if (!table) throw new Error(tr`Table '${name}' introuvable dans l'environnement.`);
    const file = join(project.paths.tables, `${n.bare(table.LogicalName)}.yaml`);
    if (existsSync(file)) throw new Error(tr`${file} existe déjà : ajoute la table à ce fichier à la main, ou renomme-le.`);
    const doc = new Document({ Tables: [newTableSpec(table, ctx, n, warnings, { inModel: (name) => name === table.LogicalName || inModel(name), owners })] });
    const spec = doc.getIn(['Tables', 0], true);
    for (const key of ['Attributes', 'Keys', 'ManyToMany']) for (const item of spec.get(key, true)?.items ?? []) item.flow = true;
    if (spec.get('PrimaryName', true)) spec.get('PrimaryName', true).flow = true;
    doc.commentBefore = tr` Généré par pp tables pull depuis l'environnement (table ${table.LogicalName}).`;
    docs.set(file, doc);
    created.push(file);
    report('+', file, tr`table ${table.LogicalName} (nouveau fichier)`);
  }

  const touched = new Set([...changes.map((c) => c.file), ...created]);
  return {
    changes,
    warnings,
    // Le YAML est validé avant d'être écrit : un fichier invalide bloquerait les commandes suivantes
    write() {
      const invalid = [...touched].flatMap((file) => schemaErrors('tables', docs.get(file).toJS() ?? {}).map((e) => `${file} : ${e}`));
      if (invalid.length) throw new Error(tr`YAML obtenu invalide, rien n'est écrit :\n${invalid.join('\n')}`);
      if (created.length) mkdirSync(project.paths.tables, { recursive: true });
      for (const file of touched) writeFileSync(file, unpadSequences(docs.get(file).toString({ lineWidth: 0 })));
      return [...touched];
    },
  };
}
