// Flows cloud de la solution : Workflows/<Nom>-<GUID>.json (définition) et .json.data.xml (métadonnées)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { solutionSrc } from './solution.mjs';
import { tr } from './i18n.mjs';

export const workflowsDir = (project) => join(solutionSrc(project), 'Workflows');

// Flows locaux : nom, identifiant (minuscules, sans accolades), fichier JSON, références de connexion utilisées
export function localFlows(project) {
  const dir = workflowsDir(project);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.json.data.xml')).map((f) => {
    const xml = readFileSync(join(dir, f), 'utf8');
    const json = join(dir, f.replace(/\.data\.xml$/, ''));
    const connectionReferences = existsSync(json) ? Object.values(JSON.parse(readFileSync(json, 'utf8')).properties?.connectionReferences ?? {}) : [];
    const refs = connectionReferences.map((r) => r.connection?.connectionReferenceLogicalName).filter(Boolean);
    return {
      name: xml.match(/<Workflow [^>]*Name="([^"]*)"/)?.[1] ?? f,
      id: xml.match(/WorkflowId="\{?([0-9a-f-]+)\}?"/i)?.[1].toLowerCase(),
      file: json,
      refs: [...new Set(refs.map((r) => r.toLowerCase()))],
      connectors: [...new Set(connectionReferences.map((r) => r.api?.name).filter(Boolean))],
    };
  });
}

// Flows de l'environnement par identifiant : statecode (0 désactivé, 1 activé), statuscode
export async function envFlows(dv, ids) {
  if (!ids.length) return new Map();
  const filter = ids.map((id) => `workflowid eq ${id}`).join(' or ');
  const rows = await dv.getAll(`workflows?$filter=${filter}&$select=workflowid,name,statecode,statuscode`);
  return new Map(rows.map((r) => [r.workflowid.toLowerCase(), r]));
}

export const STATES = { 0: tr`désactivé`, 1: tr`activé`, 2: tr`suspendu` };
