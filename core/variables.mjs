// Variables d'environnement : variables.yaml ↔ tables environmentvariabledefinition et environmentvariablevalue (Web API).
// La définition est dans la solution ; la valeur de l'environnement ciblé reste hors solution, pour ne pas être déployée avec elle.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseDocument } from 'yaml';
import { readYaml } from './fs.mjs';
import { naming } from './tables.mjs';

export const TYPES = { String: 100000000, Number: 100000001, Boolean: 100000002, JSON: 100000003, DataSource: 100000004, Secret: 100000005 };
const typeName = (code) => Object.keys(TYPES).find((k) => TYPES[k] === code);
const SELECT = 'environmentvariabledefinitionid,schemaname,displayname,description,type,defaultvalue';

// Valeur du YAML → texte stocké (booléens en yes/no, JSON sérialisé)
export function toText(type, value) {
  if (value === undefined || value === null) return null;
  if (type === 'Boolean') return value ? 'yes' : 'no';
  if (type === 'JSON' && typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

// Texte stocké → valeur du YAML
function fromText(type, text) {
  if (text === null || text === undefined) return undefined;
  if (type === 'Boolean') return text === 'yes';
  if (type === 'Number' && text !== '' && !Number.isNaN(Number(text))) return Number(text);
  return text;
}

export function readSpec(project) {
  const file = project.paths.variables;
  return existsSync(file) ? readYaml(file).EnvironmentVariables ?? [] : [];
}

export function resolveSpec(spec, { prefix }) {
  const { withPrefix } = naming(prefix);
  return spec.map((s) => ({
    name: withPrefix(s.Name),
    type: s.Type,
    displayName: s.DisplayName ?? s.Name,
    description: s.Description ?? null,
    default: toText(s.Type, s.Default),
    value: toText(s.Type, s.Value),
  }));
}

async function componentType(dv, entity) {
  const [{ solutioncomponenttype }] = (await dv.get(`solutioncomponentdefinitions?$filter=primaryentityname eq '${entity}'&$select=solutioncomponenttype`)).value;
  return solutioncomponenttype;
}

// Définitions de l'environnement avec leur valeur ; inSolution : rattachées à la solution
export async function envVariables(dv, solution) {
  const [{ solutionid }] = (await dv.get(`solutions?$filter=uniquename eq '${solution}'&$select=solutionid`)).value;
  const types = { definition: await componentType(dv, 'environmentvariabledefinition'), value: await componentType(dv, 'environmentvariablevalue') };
  const members = new Set((await dv.getAll(`solutioncomponents?$filter=_solutionid_value eq ${solutionid} and (componenttype eq ${types.definition} or componenttype eq ${types.value})&$select=objectid`)).map((c) => c.objectid));
  const values = new Map((await dv.getAll('environmentvariablevalues?$select=environmentvariablevalueid,value,_environmentvariabledefinitionid_value'))
    .map((v) => [v._environmentvariabledefinitionid_value, { id: v.environmentvariablevalueid, value: v.value, inSolution: members.has(v.environmentvariablevalueid) }]));
  const vars = (await dv.getAll(`environmentvariabledefinitions?$select=${SELECT}`)).map((d) => ({
    ...d,
    inSolution: members.has(d.environmentvariabledefinitionid),
    current: values.get(d.environmentvariabledefinitionid),
  }));
  return { vars, types };
}

// Étapes pour amener l'environnement au YAML. Sans destructive, ce qui manque dans le YAML est signalé.
export function plan(model, { vars, types }, { solution, prefix }, { destructive }) {
  const steps = [];
  const warnings = [];
  const errors = [];
  const byName = new Map(vars.map((v) => [v.schemaname.toLowerCase(), v]));
  const removeFromSolution = (id, type) => (dv) => dv.post('RemoveSolutionComponent', { ComponentId: id, ComponentType: type, SolutionUniqueName: solution });

  for (const v of model) {
    const existing = byName.get(v.name.toLowerCase());
    const fields = { displayname: v.displayName, description: v.description, defaultvalue: v.default };
    let definition;
    if (!existing) {
      steps.push({
        op: '+', label: `${v.name} (${v.type})`,
        run: async (dv) => {
          const body = { schemaname: v.name, type: TYPES[v.type], ...fields };
          if (v.type === 'Secret') body.secretstore = 0; // Azure Key Vault
          await dv.post('environmentvariabledefinitions', body, { solution });
        },
      });
      // Valeur créée après la définition : son id n'est connu qu'à l'exécution
      definition = async (dv) => (await dv.get(`environmentvariabledefinitions?$filter=schemaname eq '${v.name}'&$select=environmentvariabledefinitionid`)).value[0].environmentvariabledefinitionid;
    } else {
      const id = existing.environmentvariabledefinitionid;
      definition = async () => id;
      if (existing.type !== TYPES[v.type]) {
        errors.push(`${v.name} : type ${typeName(existing.type)} dans l'environnement, ${v.type} dans le YAML. Le type d'une variable ne change pas : donne-lui un autre nom.`);
        continue;
      }
      if (!existing.inSolution) {
        steps.push({
          op: '+', label: `${v.name} : ajout à la solution (variable existante)`,
          run: (dv) => dv.post('AddSolutionComponent', { ComponentId: id, ComponentType: types.definition, SolutionUniqueName: solution, AddRequiredComponents: false }),
        });
      }
      const changed = [['nom affiché', 'displayname'], ['description', 'description'], ['défaut', 'defaultvalue']]
        .filter(([, k]) => (existing[k] ?? null) !== fields[k]).map(([label]) => label);
      if (changed.length) {
        steps.push({ op: '~', label: `${v.name} : ${changed.join(', ')}`, run: (dv) => dv.patch(`environmentvariabledefinitions(${id})`, fields) });
      }
    }

    const current = existing?.current;
    if (v.value !== null && !current) {
      steps.push({
        op: '+', label: `${v.name} : valeur`,
        run: async (dv) => dv.post('environmentvariablevalues', {
          schemaname: `${v.name}_value`,
          value: v.value,
          'EnvironmentVariableDefinitionId@odata.bind': `/environmentvariabledefinitions(${await definition(dv)})`,
        }),
      });
    } else if (v.value !== null && current.value !== v.value) {
      steps.push({ op: '~', label: `${v.name} : valeur`, run: (dv) => dv.patch(`environmentvariablevalues(${current.id})`, { value: v.value }) });
    } else if (v.value === null && current) {
      if (destructive) steps.push({ op: '-', label: `${v.name} : valeur (le défaut s'applique)`, run: (dv) => dv.delete(`environmentvariablevalues(${current.id})`) });
      else warnings.push(`${v.name} : valeur dans l'environnement, absente du YAML (--destructive la supprime)`);
    }
    if (current?.inSolution && !(v.value === null && destructive)) {
      steps.push({ op: '~', label: `${v.name} : valeur retirée de la solution (sinon déployée avec elle)`, run: removeFromSolution(current.id, types.value) });
    }
  }

  const wanted = new Set(model.map((v) => v.name.toLowerCase()));
  const { ours } = naming(prefix);
  for (const v of vars.filter((v) => v.inSolution && !wanted.has(v.schemaname.toLowerCase()))) {
    const name = v.schemaname;
    if (destructive && ours(name)) {
      steps.push({ op: '-', label: name, run: (dv) => dv.delete(`environmentvariabledefinitions(${v.environmentvariabledefinitionid})`) });
    } else {
      warnings.push(`${name} : dans la solution, absente du YAML${ours(name) ? ' (--destructive la supprime)' : ''}`);
    }
  }
  return { steps, warnings, errors };
}

// Écrit les variables de la solution dans variables.yaml. Les entrées existantes gardent leur place et leurs commentaires.
export function pull(project, { vars }, { prefix }) {
  const { ours, bare, withPrefix } = naming(prefix);
  const key = (name) => withPrefix(name).toLowerCase();
  const file = project.paths.variables;
  const doc = existsSync(file) ? parseDocument(readFileSync(file, 'utf8')) : parseDocument('EnvironmentVariables: []\n');
  if (!doc.has('EnvironmentVariables')) doc.set('EnvironmentVariables', doc.createNode([]));
  const seq = doc.get('EnvironmentVariables');
  seq.flow = false;
  const changes = [];
  const skipped = [];
  const fromEnv = vars.filter((v) => v.inSolution);
  const envByName = new Map(fromEnv.map((v) => [v.schemaname.toLowerCase(), v]));
  const fieldsOf = (env) => {
    const type = typeName(env.type);
    return { Type: type, DisplayName: env.displayname, Description: env.description ?? undefined, Default: fromText(type, env.defaultvalue), Value: fromText(type, env.current?.value) };
  };
  const same = (a, b) => toText('JSON', a) === toText('JSON', b);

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
    const changed = Object.entries(fieldsOf(env)).filter(([k, v]) => !same(k === 'DisplayName' ? (item.get(k) ?? name) : item.toJSON()[k], v));
    for (const [k, v] of changed) (v === undefined ? item.delete(k) : item.set(k, v));
    if (changed.length) changes.push({ op: '~', label: `${name} : ${changed.map(([k]) => k).join(', ')}` });
  }
  for (const env of envByName.values()) {
    const logical = env.schemaname;
    if (env.type === TYPES.DataSource) {
      skipped.push(logical);
      continue;
    }
    const entry = { Name: ours(logical) ? bare(logical) : logical, ...fieldsOf(env) };
    for (const k of Object.keys(entry)) if (entry[k] === undefined) delete entry[k];
    seq.items.push(doc.createNode(entry));
    changes.push({ op: '+', label: logical });
  }
  return { changes, skipped, data: doc.toJS(), write: () => writeFileSync(file, doc.toString()) };
}
