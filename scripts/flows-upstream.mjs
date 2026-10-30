// Régénère reference/flows/ (functions.json, builtins.json) depuis _upstream/logic-apps (LogicAppsUX, MIT).
// Les sources TS sont importées telles quelles (type stripping de Node) ; leurs dépendances (intl, utils) sont remplacées
// par un module factice. node scripts/flows-upstream.mjs
import { registerHooks } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = join(import.meta.dirname, '..');
const upstream = join(root, '_upstream/logic-apps/libs');
const out = join(root, 'reference/flows');

const stub = `
const keys = new Proxy({}, { get: (_, k) => k });
export const SettingScope = keys, OutputSecureDataMode = keys, OperationOptions = keys, RecurrenceType = keys;
export const getIntl = () => ({ formatMessage: (m) => m.defaultMessage });
export const getFrequencyValues = () => ['Month', 'Week', 'Day', 'Hour', 'Minute', 'Second'];
export const coreBadge = {};
`;
registerHooks({
  resolve(specifier, context, next) {
    if (/logic-apps-shared$|utils\/src$|intl\/src$|\/badges$/.test(specifier)) return { url: 'stub:upstream', shortCircuit: true };
    if (specifier.startsWith('.') && !/\.\w+$/.test(specifier)) specifier += '.ts';
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url === 'stub:upstream') return { format: 'module', source: stub, shortCircuit: true };
    return next(url, context);
  },
});

const load = (path) => import(pathToFileURL(join(upstream, path)).href);

// Fonctions d'expression : types et optionnels lus dans la signature textuelle (« substring(text: string, length?: integer) »)
const { FunctionGroupDefinitions } = await load('designer-ui/src/lib/workflow/languageservice/templatefunctions.ts');
const functions = FunctionGroupDefinitions.flatMap((group) => group.functions.map((f) => ({
  name: f.name,
  group: group.id,
  signatures: f.signatures.map((s) => {
    const declared = s.definition.slice(s.definition.indexOf('(') + 1, s.definition.lastIndexOf(')')).split(',').map((p) => p.trim()).filter((p) => p && p !== '...');
    return {
      params: s.parameters.map((p, i) => {
        const [, optional, type] = declared[i]?.match(/^[\w.]+(\?)?\s*(?::\s*(\w+))?/) ?? [];
        return { name: p.name, type: p.type ?? type ?? 'any', ...(optional && { optional: true }), ...(p.isVariable && { variadic: true }) };
      }),
    };
  }),
  doc: f.description,
})));

// Actions built-in : type WDL (et kind) → manifeste
const m = (file) => load(`logic-apps-shared/src/designer-client-services/lib/${file}.ts`);
const [variables, datetime, http, schedule] = await Promise.all(['variables', 'datetime', 'http', 'schedule'].map((f) => m(`base/manifests/${f}`)));
const def = async (file) => (await m(file)).default;
const manifests = {
  Compose: (await m('consumption/manifests/compose')).composeManifest,
  If: await def('base/manifests/condition'),
  Foreach: await def('base/manifests/foreach'),
  Until: await def('base/manifests/until'),
  Switch: await def('base/manifests/switch'),
  Scope: await def('base/manifests/scope'),
  Terminate: await def('base/manifests/terminate'),
  InitializeVariable: variables.initializeManifest,
  SetVariable: variables.setManifest,
  IncrementVariable: variables.incrementManifest,
  DecrementVariable: variables.decrementManifest,
  AppendToArrayVariable: variables.appendArrayManifest,
  AppendToStringVariable: variables.appendStringManifest,
  Http: http.httpManifest,
  HttpWebhook: http.httpWebhookManifest,
  ParseJson: await def('base/manifests/parsejson'),
  Query: await def('base/manifests/query'),
  Select: await def('base/manifests/select'),
  Join: await def('base/manifests/join'),
  'Table/CSV': await def('base/manifests/csvtable'),
  'Table/HTML': await def('base/manifests/htmltable'),
  Response: await def('base/manifests/response'),
  Request: await def('base/manifests/request'),
  Recurrence: schedule.recurrenceManifest,
  'Wait/Delay': schedule.delayManifest,
  'Wait/DelayUntil': schedule.delayUntilManifest,
  'Expression/AddToTime': datetime.addToTimeManifest,
  'Expression/SubtractFromTime': datetime.subtractFromTimeManifest,
  'Expression/ConvertTimeZone': datetime.convertTimezoneManifest,
  'Expression/CurrentTime': datetime.currentTimeManifest,
  'Expression/GetFutureTime': datetime.getFutureTimeManifest,
  'Expression/GetPastTime': datetime.getPastTimeManifest,
};

// Garde la forme des entrées (types, obligatoires, enums) et l'emplacement dans l'action ; retire l'habillage du designer
const keep = new Set(['type', 'properties', 'required', 'items', 'enum', 'additionalProperties', 'default', 'format']);
function slim(schema) {
  if (Array.isArray(schema)) return schema.map(slim);
  if (!schema || typeof schema !== 'object') return schema;
  return Object.fromEntries(Object.entries(schema).filter(([k]) => keep.has(k)).map(([k, v]) => [k, k === 'properties' ? Object.fromEntries(Object.entries(v).map(([p, s]) => [p, slim(s)])) : slim(v)]));
}
const builtins = Object.fromEntries(Object.entries(manifests).map(([key, { properties: p }]) => [key, {
  ...(p.inputs && { inputs: slim(p.inputs), inputsLocation: p.inputsLocation ?? ['inputs'] }),
  ...(p.isInputsOptional && { inputsOptional: true }),
  settings: Object.keys(p.settings ?? {}),
}]));

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'functions.json'), JSON.stringify(functions, null, 1) + '\n');
writeFileSync(join(out, 'builtins.json'), JSON.stringify(builtins, null, 1) + '\n');
console.log(`${functions.length} fonctions, ${Object.keys(builtins).length} built-ins → ${out}`);
