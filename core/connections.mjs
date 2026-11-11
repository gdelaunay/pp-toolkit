// Références de connexion : connections.yaml ↔ table connectionreference, directement dans la solution (Web API).
// La connexion liée (connectionid) n'est pas dans le YAML : elle dépend de l'environnement, qui fait foi.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseDocument } from 'yaml';
import { readYaml } from './fs.mjs';
import { naming } from './tables.mjs';

const API = '/providers/Microsoft.PowerApps/apis/';
const SELECT = 'connectionreferenceid,connectionreferencelogicalname,connectionreferencedisplayname,connectorid,connectionid,description';

export const connectorName = (connectorId) => connectorId?.split('/').pop();

export function readSpec(project) {
  const file = project.paths.connections;
  return existsSync(file) ? readYaml(file).ConnectionReferences ?? [] : [];
}

// Références de la spec : nom logique préfixé, en minuscules comme dans le maker
export function resolveSpec(spec, { prefix }) {
  const { withPrefix } = naming(prefix);
  return spec.map((s, index) => ({
    name: withPrefix(s.Name).toLowerCase(),
    connector: s.Connector,
    displayName: s.DisplayName ?? s.Name,
    description: s.Description ?? null,
    index,
  }));
}

// Identifiant de l'environnement (Power Platform), attendu par pa
export async function environmentId(dv) {
  const { Detail } = await dv.get("RetrieveCurrentOrganization(AccessType=@a)?@a=Microsoft.Dynamics.CRM.EndpointAccessType'Default'");
  return Detail.EnvironmentId;
}

// Références de l'environnement ; inSolution : rattachées à la solution
export async function envReferences(dv, solution) {
  const [{ solutionid }] = (await dv.get(`solutions?$filter=uniquename eq '${solution}'&$select=solutionid`)).value;
  const [{ solutioncomponenttype: componentType }] = (await dv.get("solutioncomponentdefinitions?$filter=primaryentityname eq 'connectionreference'&$select=solutioncomponenttype")).value;
  const members = new Set((await dv.getAll(`solutioncomponents?$filter=_solutionid_value eq ${solutionid} and componenttype eq ${componentType}&$select=objectid`)).map((c) => c.objectid));
  const refs = (await dv.getAll(`connectionreferences?$select=${SELECT}`)).map((r) => ({ ...r, inSolution: members.has(r.connectionreferenceid) }));
  return { refs, componentType };
}

// Étapes pour amener l'environnement au YAML. Sans destructive, les références de la solution absentes du YAML sont signalées.
export function plan(model, { refs, componentType }, { solution, prefix }, { destructive }) {
  const steps = [];
  const warnings = [];
  const errors = [];
  const byName = new Map(refs.map((r) => [r.connectionreferencelogicalname.toLowerCase(), r]));

  for (const ref of model) {
    const existing = byName.get(ref.name);
    if (!existing) {
      steps.push({
        op: '+', label: `${ref.name} (${ref.connector})`,
        run: (dv) => dv.post('connectionreferences', {
          connectionreferencelogicalname: ref.name,
          connectionreferencedisplayname: ref.displayName,
          connectorid: API + ref.connector,
          description: ref.description,
        }, { solution }),
      });
      continue;
    }
    const id = existing.connectionreferenceid;
    if (connectorName(existing.connectorid).toLowerCase() !== ref.connector.toLowerCase()) {
      errors.push(`${ref.name} : connecteur ${connectorName(existing.connectorid)} dans l'environnement, ${ref.connector} dans le YAML. Le connecteur d'une référence ne change pas : donne-lui un autre nom.`);
      continue;
    }
    if (!existing.inSolution) {
      steps.push({
        op: '+', label: `${ref.name} : ajout à la solution (référence existante)`,
        run: (dv) => dv.post('AddSolutionComponent', { ComponentId: id, ComponentType: componentType, SolutionUniqueName: solution, AddRequiredComponents: false }),
      });
    }
    const changed = [];
    if (existing.connectionreferencedisplayname !== ref.displayName) changed.push('nom affiché');
    if ((existing.description ?? null) !== ref.description) changed.push('description');
    if (changed.length) {
      steps.push({
        op: '~', label: `${ref.name} : ${changed.join(', ')}`,
        run: (dv) => dv.patch(`connectionreferences(${id})`, { connectionreferencedisplayname: ref.displayName, description: ref.description }),
      });
    }
  }

  const wanted = new Set(model.map((r) => r.name));
  const { ours } = naming(prefix);
  for (const r of refs.filter((r) => r.inSolution && !wanted.has(r.connectionreferencelogicalname.toLowerCase()))) {
    const name = r.connectionreferencelogicalname;
    if (destructive && ours(name)) {
      steps.push({ op: '-', label: name, run: (dv) => dv.delete(`connectionreferences(${r.connectionreferenceid})`) });
    } else {
      warnings.push(`${name} : dans la solution, absente du YAML${ours(name) ? ' (--destructive la supprime)' : ''}`);
    }
  }
  return { steps, warnings, errors };
}

// État de la liaison d'une référence de l'environnement, d'après les connexions listées par pa
export function linkState(ref, connections) {
  if (!ref) return { ok: false, absent: true, text:'absente de l\'environnement' };
  if (!ref.connectionid) return { ok: false, text: 'non liée' };
  if (!connections) return { ok: true, text: `liée à ${ref.connectionid}` };
  const connection = connections.find((c) => c.id === ref.connectionid);
  if (!connection) return { ok: false, text: `liée à ${ref.connectionid}, connexion introuvable (supprimée, ou d'un autre compte)` };
  const ok = connection.status === 'Connected';
  return { ok, text: `liée à « ${connection.displayName} »${connection.createdBy ? ` (${connection.createdBy})` : ''}${ok ? '' : `, ${connection.status}`}` };
}

// Écrit les références de la solution dans connections.yaml. Les entrées existantes gardent leur place et leurs commentaires.
export function pull(project, { refs }, { prefix }) {
  const { ours, bare, withPrefix } = naming(prefix);
  const key = (name) => withPrefix(name).toLowerCase();
  const file = project.paths.connections;
  const doc = existsSync(file) ? parseDocument(readFileSync(file, 'utf8')) : parseDocument('ConnectionReferences: []\n');
  if (!doc.has('ConnectionReferences')) doc.set('ConnectionReferences', doc.createNode([]));
  const seq = doc.get('ConnectionReferences');
  seq.flow = false;
  const changes = [];
  const fromEnv = refs.filter((r) => r.inSolution);
  const envByName = new Map(fromEnv.map((r) => [r.connectionreferencelogicalname.toLowerCase(), r]));

  // Entrées du YAML : mises à jour, ou retirées si absentes de la solution
  for (let i = seq.items.length - 1; i >= 0; i--) {
    const item = seq.items[i];
    const name = item.get('Name');
    const env = envByName.get(key(name));
    if (!env) {
      seq.items.splice(i, 1);
      changes.push({ op: '-', label: name });
      continue;
    }
    envByName.delete(key(name));
    const fields = { Connector: connectorName(env.connectorid), DisplayName: env.connectionreferencedisplayname, Description: env.description ?? undefined };
    const changed = Object.entries(fields).filter(([k, v]) => (k === 'DisplayName' ? (item.get(k) ?? name) : item.get(k)) !== v);
    for (const [k, v] of changed) (v === undefined ? item.delete(k) : item.set(k, v));
    if (changed.length) changes.push({ op: '~', label: `${name} : ${changed.map(([k]) => k).join(', ')}` });
  }
  // Références de la solution absentes du YAML
  for (const env of envByName.values()) {
    const logical = env.connectionreferencelogicalname;
    const entry = { Name: ours(logical) ? bare(logical) : logical, Connector: connectorName(env.connectorid), DisplayName: env.connectionreferencedisplayname };
    if (env.description) entry.Description = env.description;
    seq.items.push(doc.createNode(entry));
    changes.push({ op: '+', label: logical });
  }
  return { changes, data: doc.toJS(), write: () => writeFileSync(file, doc.toString()) };
}
