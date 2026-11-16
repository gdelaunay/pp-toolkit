// Référentiel des connecteurs (reference/flows/connectors.json et connectors/<nom>.json), depuis l'API Power Apps.
// Le swagger est réduit à ce que le JSON d'un flow utilise : opérations, paramètres aplatis (emailMessage/To), champs de réponse.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { azToken } from './auth.mjs';
import { tr } from './i18n.mjs';

export const REFERENCE = join(import.meta.dirname, '../reference/flows');
// Fiches non versionnées, récupérées à la demande ; PP_CONNECTORS_DIR : autre dossier (fiches des tests)
const connectorsDir = () => process.env.PP_CONNECTORS_DIR ?? join(REFERENCE, 'connectors');
const API = 'https://api.powerapps.com/providers/Microsoft.PowerApps/apis';
const MAX_DEPTH = 6;

async function get(project, envId, name = '') {
  const token = await azToken('https://service.powerapps.com/', project.tenant);
  const url = `${API}${name && `/${name}`}?api-version=2016-11-01&$filter=environment eq '${envId}'`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  const text = await res.text();
  if (!res.ok) throw new Error(tr`GET ${name || 'apis'} : HTTP ${res.status} ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

// Connecteurs visibles dans l'environnement, hors connecteurs custom (propres à l'environnement)
export async function fetchConnectors(project, envId) {
  const { value } = await get(project, envId);
  return value.filter((a) => !a.properties.isCustomApi)
    .map(({ name, properties: p }) => ({ name, displayName: p.displayName, publisher: p.publisher, tier: p.tier }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchConnector(project, envId, name) {
  const { properties: p } = await get(project, envId, name);
  if (!p?.swagger) throw new Error(tr`${name} : swagger absent de la réponse`);
  return { name, displayName: p.displayName, publisher: p.publisher, tier: p.tier, operations: reduceSwagger(p.swagger) };
}

function resolver(swagger) {
  return (node) => {
    for (let n = 0; node?.$ref && n < 20; n++) {
      node = node.$ref.replace(/^#\//, '').split('/').reduce((o, k) => o?.[k.replace(/~1/g, '/').replace(/~0/g, '~')], swagger);
    }
    return node ?? {};
  };
}

const isDynamic = (s) => s['x-ms-dynamic-schema'] || s['x-ms-dynamic-properties'];
const visibility = (s) => s['x-ms-visibility'] && s['x-ms-visibility'] !== 'none' ? s['x-ms-visibility'] : undefined;

// Paramètres d'un objet aplatis : chemin → fiche ; dynamic : préfixes dont le contenu dépend de l'environnement (colonnes d'une table…)
function flatten(schema, prefix, required, resolve, out, depth = 0) {
  const s = resolve(schema);
  if (isDynamic(s) || (s.type === 'object' && !s.properties && depth < MAX_DEPTH) || depth >= MAX_DEPTH) {
    out.dynamic.push(prefix);
    if (prefix) out.params[prefix] = param(s, required);
    return;
  }
  if (s.type === 'object' || s.properties) {
    const req = new Set(s.required ?? []);
    for (const [k, v] of Object.entries(s.properties)) flatten(v, prefix ? `${prefix}/${k}` : k, required && req.has(k), resolve, out, depth + 1);
    return;
  }
  out.params[prefix] = param(s, required);
}

function param(s, required) {
  const p = { type: s.type ?? 'object' };
  if (required && s['x-ms-visibility'] !== 'internal') p.required = true;
  if (s.enum) p.enum = s.enum;
  if (visibility(s)) p.visibility = visibility(s);
  if (s['x-ms-summary']) p.summary = s['x-ms-summary'];
  return p;
}

// Champs de la réponse, au premier niveau (body('X')?['champ']) ; null si dynamique ou absente
function responseFields(op, resolve) {
  const r = op.responses?.['200'] ?? op.responses?.['201'];
  const s = r?.schema && resolve(r.schema);
  if (!s || isDynamic(s) || !s.properties) return null;
  return Object.keys(s.properties);
}

export function reduceSwagger(swagger) {
  const resolve = resolver(swagger);
  const operations = {};
  for (const [path, item] of Object.entries(swagger.paths ?? {})) {
    for (const [method, op] of Object.entries(item)) {
      if (!op?.operationId) continue;
      const out = { params: {}, dynamic: [] };
      for (const raw of [...(item.parameters ?? []), ...(op.parameters ?? [])]) {
        const p = resolve(raw);
        if (p.name === 'connectionId') continue;
        // Interne : rempli par le moteur, absent du JSON du flow
        const required = p.required && p['x-ms-visibility'] !== 'internal';
        if (p.in === 'body') flatten(p.schema ?? {}, p.name, required, resolve, out);
        else out.params[p.name] = param(p, required);
      }
      operations[op.operationId] = {
        summary: op.summary,
        method,
        path,
        ...(op['x-ms-trigger'] && { trigger: op['x-ms-trigger'] }),
        ...(op.deprecated && { deprecated: true }),
        ...(visibility(op) && { visibility: visibility(op) }),
        params: out.params,
        ...(out.dynamic.length && { dynamic: out.dynamic }),
        response: responseFields(op, resolve),
      };
    }
  }
  return operations;
}

// Fiches manquantes des connecteurs utilisés par les flows (validation complète) ; ne fait rien si tout est là
export async function ensureConnectors(project, flows, envId) {
  const missing = [...new Set(flows.flatMap((f) => f.connectors))].filter((name) => !readConnector(name)).sort();
  if (!missing.length) return;
  const id = await envId();
  for (const name of missing) {
    try {
      const file = writeConnector(await fetchConnector(project, id, name));
      cache.delete(name);
      console.log(tr`Fiche du connecteur ${name} récupérée : ${file.slice(project.root.length + 1)}`);
    } catch (e) {
      console.log(tr`Fiche du connecteur ${name} indisponible (${e.message.split('\n')[0]}) : paramètres non vérifiés.`);
    }
  }
}

export function writeConnectors(list) {
  writeFileSync(join(REFERENCE, 'connectors.json'), `${JSON.stringify(list, null, 1)}\n`);
}

export function writeConnector(connector) {
  const dir = connectorsDir();
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${connector.name}.json`);
  writeFileSync(file, `${JSON.stringify(connector, null, 1)}\n`);
  return file;
}

// Lecture hors ligne pour les validateurs ; undefined si absent
const cache = new Map();
export function readConnector(name) {
  if (!cache.has(name)) {
    const file = join(connectorsDir(), `${name}.json`);
    cache.set(name, existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined);
  }
  return cache.get(name);
}

export function readConnectorList() {
  const file = join(REFERENCE, 'connectors.json');
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined;
}
