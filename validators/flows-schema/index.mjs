// Flows cloud (solutions/*/src/Workflows/*.json) : structure, graphe runAfter, expressions, références de connexion.
// Référentiel : reference/flows/functions.json et builtins.json (scripts/flows-upstream.mjs).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseJson, pointer } from '../../core/json-pos.mjs';
import { ExpressionError, functionCalls, parseTemplate } from '../../core/wdl/expression.mjs';
import { readSpec } from '../../core/connections.mjs';

const ref = join(import.meta.dirname, '../../reference/flows');
let reference;
function loadReference() {
  if (reference) return reference;
  const functions = new Map(JSON.parse(readFileSync(join(ref, 'functions.json'), 'utf8')).map((f) => [f.name.toLowerCase(), f]));
  const builtins = JSON.parse(readFileSync(join(ref, 'builtins.json'), 'utf8'));
  return (reference = { functions, builtins });
}

// Types propres à Power Automate, absents des manifestes LogicAppsUX
const connectorTypes = new Set(['OpenApiConnection', 'OpenApiConnectionWebhook', 'OpenApiConnectionNotification']);
const otherTypes = new Set(['Workflow', 'ApiConnection', 'ApiConnectionWebhook', 'Function']);
const statuses = new Set(['succeeded', 'failed', 'skipped', 'timedout']); // casse libre (le designer écrit aussi SUCCEEDED)

// Conteneurs d'actions d'une action : [chemin relatif, libellé]
function containers(action) {
  const list = [];
  if (action.actions) list.push([['actions'], null]);
  if (action.else?.actions) list.push([['else', 'actions'], 'else']);
  if (action.default?.actions) list.push([['default', 'actions'], 'default']);
  for (const [name, c] of Object.entries(action.cases ?? {})) if (c?.actions) list.push([['cases', name, 'actions'], name]);
  return list;
}

const builtinKey = (a) => [`${a.type}/${a.kind}`, a.type].find((k) => loadReference().builtins[k]);
const jsonType = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : Number.isInteger(v) ? 'integer' : typeof v);
const isExpression = (v) => typeof v === 'string' && v.includes('@');

function checkFile(file, ctx) {
  const diagnostics = [];
  let doc;
  try {
    doc = parseJson(readFileSync(file, 'utf8'));
  } catch (e) {
    return [{ file, line: e.line, col: e.col, severity: 'error', rule: 'json', message: e.message }];
  }
  const { value: flow, pos } = doc;
  const at = (path) => pos.get(path) ?? pos.get('');
  const report = (path, severity, rule, message, offset) => {
    const p = at(path);
    diagnostics.push({ file, line: p.line, col: offset === undefined ? p.col : p.col + 1 + offset, severity, rule, message });
  };

  const definition = flow?.properties?.definition;
  if (!definition || typeof definition !== 'object') {
    report('', 'error', 'structure', 'properties.definition absent');
    return diagnostics;
  }
  const defPath = '/properties/definition';
  const triggers = Object.entries(definition.triggers ?? {});
  if (triggers.length !== 1) report(pointer(defPath, 'triggers'), 'error', 'structure', `un flow a exactement un déclencheur (${triggers.length} trouvé(s))`);

  // Inventaire des actions : nom → { action, path, siblings, ancestors (conteneurs englobants, du plus proche au plus lointain) }
  const actions = new Map();
  function collect(map, path, ancestors) {
    if (!map || typeof map !== 'object') return;
    const siblings = Object.keys(map);
    for (const [name, action] of Object.entries(map)) {
      const actionPath = pointer(path, name);
      if (actions.has(name)) report(actionPath, 'error', 'graph', `action '${name}' en double (les noms sont uniques dans tout le flow)`);
      actions.set(name, { name, action, path: actionPath, siblings, ancestors });
      for (const [rel] of containers(action)) collect(rel.reduce((o, k) => o?.[k], action), rel.reduce(pointer, actionPath), [name, ...ancestors]);
    }
  }
  collect(definition.actions, pointer(defPath, 'actions'), []);

  // Type, entrées des built-ins, runAfter
  const { builtins, functions } = loadReference();
  const checkInputs = (node, path, key) => {
    const spec = builtins[key];
    if (!spec?.inputs) return;
    const target = spec.inputsLocation.reduce((o, k) => o?.[k], node);
    const targetPath = spec.inputsLocation.reduce(pointer, path);
    if (target === undefined) {
      if (!spec.inputsOptional && spec.inputs.required?.length) report(path, 'error', 'inputs', `${key} : '${spec.inputsLocation.join('.')}' absent`);
      return;
    }
    if (isExpression(target) || typeof target !== 'object') return;
    for (const name of spec.inputs.required ?? []) {
      if (target[name] === undefined) report(targetPath, 'error', 'inputs', `${key} : entrée obligatoire '${name}' absente`);
    }
    for (const [name, s] of Object.entries(spec.inputs.properties ?? {})) {
      const v = target[name];
      if (v === undefined || isExpression(v) || !s.type) continue;
      const t = jsonType(v);
      if (t !== s.type && !(s.type === 'number' && t === 'integer')) report(pointer(targetPath, name), 'error', 'inputs', `${key} : '${name}' doit être de type ${s.type} (${t} trouvé)`);
      else if (s.enum && !s.enum.includes(v)) report(pointer(targetPath, name), 'error', 'inputs', `${key} : '${name}' vaut ${JSON.stringify(v)}, attendu : ${s.enum.join(', ')}`);
    }
  };
  const checkType = (node, path, triggerKind) => {
    if (!node?.type) return report(path, 'error', 'structure', `'type' absent`);
    const key = builtinKey(node);
    if (!key && !connectorTypes.has(node.type) && !otherTypes.has(node.type)) report(pointer(path, 'type'), 'error', 'structure', `type ${triggerKind} inconnu '${node.type}${node.kind ? `/${node.kind}` : ''}'`);
    else if (key) checkInputs(node, path, key);
  };
  for (const [name, trigger] of triggers) checkType(trigger, pointer(pointer(defPath, 'triggers'), name), 'de déclencheur');

  for (const a of actions.values()) {
    checkType(a.action, a.path, 'd\'action');
    // Refusé seulement à l'activation par le moteur : case de type chaîne ou nombre, sans doublon
    if (a.action.type === 'Switch') {
      const seen = new Set();
      for (const [name, c] of Object.entries(a.action.cases ?? {})) {
        const p = pointer(pointer(pointer(a.path, 'cases'), name), 'case');
        if (!['string', 'number'].includes(typeof c?.case)) report(p, 'error', 'structure', `Switch : 'case' de '${name}' doit être une chaîne ou un nombre (${JSON.stringify(c?.case)} trouvé)`);
        else if (seen.has(c.case)) report(p, 'error', 'structure', `Switch : valeur ${JSON.stringify(c.case)} en double`);
        seen.add(c?.case);
      }
    }
    const runAfter = a.action.runAfter ?? {};
    for (const [prev, st] of Object.entries(runAfter)) {
      const p = pointer(pointer(a.path, 'runAfter'), prev);
      if (!a.siblings.includes(prev)) {
        report(p, 'error', 'graph', actions.has(prev) ? `runAfter : '${prev}' n'est pas au même niveau que '${a.name}'` : `runAfter : action '${prev}' inconnue`);
      }
      for (const s of Array.isArray(st) ? st : []) if (!statuses.has(String(s).toLowerCase())) report(p, 'error', 'graph', `runAfter : statut '${s}' invalide (Succeeded, Failed, Skipped, TimedOut)`);
    }
  }

  // Prédécesseurs garantis (runAfter transitif) ; un cycle est signalé une fois
  const predecessors = new Map();
  const visiting = new Set();
  function before(name) {
    if (predecessors.has(name)) return predecessors.get(name);
    if (visiting.has(name)) return new Set();
    visiting.add(name);
    const a = actions.get(name);
    const set = new Set();
    for (const prev of Object.keys(a.action.runAfter ?? {})) {
      if (!a.siblings.includes(prev)) continue;
      if (visiting.has(prev)) {
        report(pointer(a.path, 'runAfter'), 'error', 'graph', `cycle runAfter entre '${name}' et '${prev}'`);
        continue;
      }
      set.add(prev);
      for (const p of before(prev)) set.add(p);
    }
    visiting.delete(name);
    predecessors.set(name, set);
    return set;
  }
  for (const name of actions.keys()) before(name);

  // Actions déjà exécutées vues depuis une action : ses prédécesseurs et ceux de chaque conteneur englobant, conteneurs compris
  const descendants = (name) => [...actions.values()].filter((x) => x.ancestors.includes(name)).map((x) => x.name);
  function visibleFrom(owner) {
    const seen = new Set();
    for (const n of [owner.name, ...owner.ancestors]) {
      if (n !== owner.name) seen.add(n);
      for (const p of before(n)) {
        seen.add(p);
        for (const d of descendants(p)) seen.add(d);
      }
    }
    return seen;
  }

  // Variables initialisées à la racine
  const variables = new Set();
  for (const a of actions.values()) {
    if (a.action.type !== 'InitializeVariable') continue;
    if (a.ancestors.length) report(a.path, 'error', 'variables', `'${a.name}' : une variable s'initialise au niveau racine, pas dans '${a.ancestors[0]}'`);
    for (const v of a.action.inputs?.variables ?? []) if (v?.name) variables.add(v.name.toLowerCase());
  }
  const parameters = new Set(['$connections', '$authentication', ...Object.keys(definition.parameters ?? {})].map((p) => p.toLowerCase()));

  // Action propriétaire d'un chemin JSON (null = déclencheur ou hors actions)
  const byPath = new Map([...actions.values()].map((a) => [a.path, a]));
  function ownerOf(path) {
    for (let p = path; p; p = p.slice(0, p.lastIndexOf('/'))) if (byPath.has(p)) return byPath.get(p);
    return null;
  }

  function checkCall(call, path, owner) {
    const offset = call.start;
    const f = functions.get(call.name.toLowerCase());
    if (!f) return report(path, 'error', 'expression', `fonction inconnue '${call.name}'`, offset);
    const n = call.args.length;
    const fits = f.signatures.some(({ params }) => {
      const min = params.filter((p) => !p.optional && !p.variadic).length;
      return n >= min && (params.some((p) => p.variadic) || n <= params.length);
    });
    if (!fits) {
      const arities = f.signatures.map(({ params }) => params.map((p) => p.name + (p.optional ? '?' : '') + (p.variadic ? '…' : '')).join(', '));
      report(path, 'error', 'expression', `${f.name} : ${n} argument(s), attendu ${arities.map((s) => `(${s})`).join(' ou ')}`, offset);
    }
    const arg = call.args[0]?.type === 'string' ? call.args[0].value : null;
    if (arg === null) return;
    const name = f.name;
    if (['actions', 'body', 'outputs', 'result'].includes(name)) {
      if (!actions.has(arg)) return report(path, 'error', 'reference', `${name}('${arg}') : action inconnue`, offset);
      if (!owner) return report(path, 'error', 'reference', `${name}('${arg}') : le déclencheur ne peut pas référencer une action`, offset);
      const ok = visibleFrom(owner).has(arg) || (owner.action.type === 'Until' && descendants(owner.name).includes(arg));
      if (!ok) report(path, 'error', 'reference', `${name}('${arg}') : '${arg}' n'a pas encore tourné quand '${owner.name}' s'exécute (runAfter)`, offset);
    } else if (name === 'items' || name === 'iterationIndexes') {
      const loops = name === 'items' ? ['Foreach'] : ['Foreach', 'Until'];
      const target = actions.get(arg);
      const enclosing = owner && [owner.name, ...owner.ancestors].includes(arg);
      if (!target || !loops.includes(target.action.type) || !enclosing) report(path, 'error', 'reference', `${name}('${arg}') : pas une boucle ${loops.join(' ou ')} englobante`, offset);
    } else if (name === 'variables') {
      if (!variables.has(arg.toLowerCase())) report(path, 'error', 'reference', `variables('${arg}') : variable non initialisée (InitializeVariable à la racine)`, offset);
    } else if (name === 'parameters') {
      if (!parameters.has(arg.toLowerCase())) report(path, 'error', 'reference', `parameters('${arg}') : paramètre non déclaré dans definition.parameters`, offset);
    }
  }

  // Toutes les chaînes de la définition
  (function walk(node, path) {
    if (typeof node === 'string') {
      let ast;
      try {
        ast = parseTemplate(node);
      } catch (e) {
        if (!(e instanceof ExpressionError)) throw e;
        return report(path, 'error', 'expression', `expression invalide : ${e.message}`, e.index);
      }
      const owner = ownerOf(path);
      for (const call of functionCalls(ast)) checkCall(call, path, owner);
    } else if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) walk(v, pointer(path, k));
    }
  })(definition, defPath);

  // Références de connexion
  const refsPath = '/properties/connectionReferences';
  const refs = flow.properties.connectionReferences ?? {};
  const used = new Set();
  const hosts = [...triggers.map(([n, t]) => [t, pointer(pointer(defPath, 'triggers'), n)]), ...[...actions.values()].map((a) => [a.action, a.path])];
  for (const [node, path] of hosts) {
    const name = connectorTypes.has(node.type) ? node.inputs?.host?.connectionName : null;
    if (!name) continue;
    used.add(name);
    if (!refs[name]) report(pointer(pointer(pointer(path, 'inputs'), 'host'), 'connectionName'), 'error', 'connections', `connectionName '${name}' absent de properties.connectionReferences`);
  }
  const spec = readSpec(ctx.project);
  for (const [key, r] of Object.entries(refs)) {
    const path = pointer(refsPath, key);
    if (!used.has(key)) report(path, 'warning', 'connections', `référence de connexion '${key}' inutilisée`);
    const logical = r?.connection?.connectionReferenceLogicalName;
    if (!logical) continue;
    // Le préfixe du publisher dépend de l'environnement : on compare le nom qui suit
    const entry = spec.find((s) => logical.toLowerCase().replace(/^[^_]+_/, '') === s.Name.toLowerCase());
    const p = pointer(pointer(path, 'connection'), 'connectionReferenceLogicalName');
    if (!entry) report(p, 'warning', 'connections', `référence '${logical}' absente de connections.yaml (pp connections pull)`);
    else if (r.api?.name && entry.Connector !== r.api.name) report(p, 'error', 'connections', `référence '${logical}' : connecteur ${r.api.name}, connections.yaml déclare ${entry.Connector}`);
  }

  // Flows enfants : le flow appelé est dans la solution
  const guids = new Set(readdirSync(dirname(file)).map((f) => f.match(/-([0-9A-F-]{36})\.json$/i)?.[1]?.toLowerCase()).filter(Boolean));
  for (const a of actions.values()) {
    const target = a.action.type === 'Workflow' ? a.action.inputs?.host?.workflowReferenceName : null;
    if (target && !guids.has(target.toLowerCase())) report(a.path, 'warning', 'reference', `flow enfant ${target} absent de la solution`);
  }

  return diagnostics;
}

export default {
  id: 'flows-schema',
  description: 'Flows cloud : structure, graphe runAfter, expressions, références de connexion',
  match: (file) => /[\\/]Workflows[\\/][^\\/]+\.json$/i.test(file) && existsSync(join(dirname(dirname(file)), 'Other')),
  run(files, ctx) {
    return files.flatMap((file) => checkFile(file, ctx));
  },
};
