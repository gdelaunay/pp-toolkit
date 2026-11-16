// Vérification locale des colonnes formule avant le push : moteur engine/fx (FormulaColumnChecker.cs), avec les colonnes
// des tables concernées et de leurs tables liées sur deux niveaux (environnement, complété par le YAML pour ce qui n'est pas encore créé).
// Seules les formules nouvelles ou modifiées sont signalées : les autres ont déjà été acceptées par Dataverse.
import { checkFormulaColumns } from '../engine/fx/index.mjs';
import { envLabel, labelMap, quote, YAML_TYPES } from './tables.mjs';
import { tr } from './i18n.mjs';

const CRM = 'Microsoft.Dynamics.CRM.';
const entityPath = (logicalName) => `EntityDefinitions(LogicalName=${quote(logicalName)})`;

// Colonnes d'une table de l'environnement au format du moteur, undefined si elle n'existe pas
async function readColumns(dv, logicalName, ctx) {
  const base = entityPath(logicalName);
  const table = await dv.find(`${base}?$select=LogicalName,DisplayCollectionName`
    + '&$expand=Attributes($select=LogicalName,AttributeTypeName,DisplayName)'
    + ',ManyToOneRelationships($select=ReferencingAttribute,ReferencedEntity,ReferencingEntityNavigationPropertyName)');
  if (!table) return undefined;
  const byType = async (type, query = '$select=LogicalName') =>
    new Map((await dv.get(`${base}/Attributes/${CRM}${type}AttributeMetadata?${query}`)).value.map((a) => [a.LogicalName, a]));
  const [dates, strings, integers, picklists] = await Promise.all([
    byType('DateTime', '$select=LogicalName,DateTimeBehavior'),
    byType('String', '$select=LogicalName,FormatName'),
    byType('Integer', '$select=LogicalName,Format'),
    byType('Picklist', '$select=LogicalName&$expand=OptionSet'),
  ]);
  const text = (lbl) => envLabel(lbl)[ctx.language] ?? lbl?.UserLocalizedLabel?.Label;
  const collection = text(table.DisplayCollectionName);

  const columns = [];
  for (const a of table.Attributes) {
    const type = YAML_TYPES[a.AttributeTypeName?.Value] ?? 'Other';
    if (type === 'Lookup') continue;
    const column = { name: a.LogicalName, display: text(a.DisplayName), type };
    if (type === 'DateTime') column.behavior = dates.get(a.LogicalName)?.DateTimeBehavior?.Value;
    if (type === 'String') column.format = strings.get(a.LogicalName)?.FormatName?.Value;
    if (type === 'Integer') column.format = integers.get(a.LogicalName)?.Format;
    const optionSet = picklists.get(a.LogicalName)?.OptionSet;
    if (type === 'Picklist' && optionSet) {
      column.optionSet = optionSet.IsGlobal ? text(optionSet.DisplayName) : `${column.display} (${collection})`;
      column.options = optionSet.Options.map((o) => text(o.Label)).filter(Boolean);
    }
    columns.push(column);
  }
  // Lookups par leur propriété de navigation ; polymorphes (client, propriétaire : plusieurs relations) non typés
  const relations = table.ManyToOneRelationships.filter((r) => r.ReferencingEntityNavigationPropertyName);
  for (const r of relations) {
    const single = relations.filter((o) => o.ReferencingAttribute === r.ReferencingAttribute).length === 1;
    const attr = table.Attributes.find((a) => a.LogicalName === r.ReferencingAttribute);
    columns.push({
      name: r.ReferencingEntityNavigationPropertyName,
      display: single ? text(attr?.DisplayName) : undefined,
      type: single && attr?.AttributeTypeName?.Value === 'LookupType' ? 'Lookup' : 'Other',
      target: r.ReferencedEntity,
    });
  }
  return { name: logicalName, collection, columns };
}

// Colonne du YAML au format du moteur (colonne pas encore créée, ou modifiée)
function yamlColumn(attr, table, model, ctx) {
  const { spec } = attr;
  const display = labelMap(spec.DisplayName, ctx)?.[ctx.language];
  const column = { name: spec.AttributeType === 'Lookup' ? attr.schemaName : attr.logicalName, display, type: spec.AttributeType };
  if (spec.AttributeType === 'DateTime') column.behavior = spec.DateTimeBehavior ?? 'UserLocal';
  if (spec.AttributeType === 'String') column.format = spec.FormatName;
  if (spec.AttributeType === 'Integer') column.format = spec.Format;
  if (spec.AttributeType === 'Lookup') column.target = attr.target;
  if (spec.AttributeType === 'Picklist') {
    const global = attr.optionSet && model.optionSets.find((o) => o.name === attr.optionSet);
    const options = spec.Options ?? global?.spec.Options;
    const collection = labelMap(table.spec.DisplayCollectionName, ctx)?.[ctx.language];
    column.optionSet = attr.optionSet ? labelMap(global?.spec.DisplayName, ctx)?.[ctx.language] : `${display} (${collection})`;
    column.options = options?.map((o) => (typeof o === 'string' ? o : labelMap(o.Label, ctx)?.[ctx.language]));
  }
  return column;
}

// Erreurs et avertissements des formules du modèle (pp tables plan / push)
export async function checkFormulas(dv, model, env, ctx) {
  const formulas = model.tables.flatMap((t) => t.attributes.filter((a) => a.spec.Formula).map((a) => ({
    table: t, attr: a,
    check: env.tables.get(t.logicalName)?.details.get(a.logicalName)?.FormulaDefinition !== a.spec.Formula,
  })));
  if (!formulas.some((f) => f.check)) return { errors: [], warnings: [] };

  // Tables des formules, puis leurs tables liées (lookups de l'environnement et du YAML)
  const tables = new Map();
  const load = async (name) => {
    if (tables.has(name)) return tables.get(name);
    const found = await readColumns(dv, name, ctx) ?? { name, columns: [] };
    const yaml = model.tables.find((t) => t.logicalName === name);
    if (yaml) {
      const names = new Set(found.columns.map((c) => c.name.toLowerCase()));
      for (const attr of [yaml.primary, ...yaml.attributes].filter(Boolean)) {
        const column = yamlColumn(attr, yaml, model, ctx);
        if (!names.has(column.name.toLowerCase())) found.columns.push(column);
      }
    }
    tables.set(name, found);
    return found;
  };
  // Deux niveaux de lookups (Client.primarycontactid.fullname, vérifié dans le maker)
  let level = [...new Set(formulas.map((f) => f.table.logicalName))];
  for (let depth = 0; depth <= 2 && level.length; depth++) {
    const loaded = [];
    for (const name of level) if (!tables.has(name)) loaded.push(await load(name));
    level = depth < 2 ? [...new Set(loaded.flatMap((t) => t.columns.filter((c) => c.type === 'Lookup').map((c) => c.target)))] : [];
  }

  const items = formulas.map((f, i) => ({
    id: String(i), table: f.table.logicalName, column: f.attr.logicalName, text: f.attr.spec.Formula,
    expected: f.attr.spec.AttributeType, check: f.check,
  }));
  const errors = [];
  const warnings = [];
  try {
    for (const d of checkFormulaColumns({ tables: [...tables.values()], formulas: items })) {
      const item = items[Number(d.rule)];
      const excerpt = d.start > 0 || d.end < item.text.length ? ` (« ${item.text.slice(d.start, d.end)} »)` : '';
      (d.severity === 'warning' ? warnings : errors).push(`${item.table}.${item.column} : ${d.message}${excerpt}`);
    }
  } catch (e) {
    warnings.push(tr`Formules non vérifiées localement (Dataverse les validera au push) : ${e.message.split('\n')[0]}`);
  }
  return { errors, warnings };
}
