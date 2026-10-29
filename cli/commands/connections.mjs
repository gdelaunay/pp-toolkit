// pp connections [plan|push|pull|link] : références de connexion de connections.yaml ↔ solution dans l'environnement,
// puis liaison de chaque référence à une connexion (existante ou créée avec pa, éventuellement sous un autre compte).
import { existsSync } from 'node:fs';
import { relative } from 'node:path';
import { styleText } from 'node:util';
import { connectorName, envReferences, environmentId, linkState, plan, pull, readSpec, resolveSpec } from '../../core/connections.mjs';
import { connect } from '../../core/dataverse.mjs';
import { pa, paAccount, paConnections, paCreateConnection, paInteractive } from '../../core/pa.mjs';
import { choose, closePrompt, confirm } from '../../core/prompt.mjs';
import { naming, solutionContext } from '../../core/tables.mjs';
import { validate } from '../../validators/index.mjs';

const mark = (op) => styleText({ '+': 'green', '~': 'cyan', '-': 'red' }[op], op);

async function prepare(project) {
  if (existsSync(project.paths.connections) && await validate(project, [project.paths.connections])) {
    throw new Error('connections.yaml invalide : corrige les erreurs ci-dessus.');
  }
  console.log(styleText('gray', `\nConnexion à ${project.envUrl}…`));
  const dv = await connect(project);
  const ctx = await solutionContext(dv, project.solution);
  const env = await envReferences(dv, ctx.solution);
  return { dv, ctx, env, model: resolveSpec(readSpec(project), ctx) };
}

// Connexions de l'environnement vues par pa ; undefined (avec un avertissement) si pa n'est pas connecté
async function listConnections(dv) {
  try {
    const envId = await environmentId(dv);
    return { envId, connections: await paConnections(envId) };
  } catch (e) {
    console.log(`${styleText('yellow', '!')} Connexions illisibles (${e.message.split('\n')[0]}). \`pa auth login\` connecte la CLI pa.`);
    return {};
  }
}

function showLinks(model, refs, connections) {
  if (!model.length) return;
  console.log();
  const byName = new Map(refs.map((r) => [r.connectionreferencelogicalname.toLowerCase(), r]));
  for (const ref of model) {
    const state = linkState(byName.get(ref.name), connections);
    console.log(`${state.ok ? styleText('green', '✓') : styleText('yellow', '!')} ${ref.name.padEnd(32)} ${state.text}`);
  }
}

async function planOrPush(project, { push, yes, destructive }) {
  const { dv, ctx, env, model } = await prepare(project);
  const { steps, warnings, errors } = plan(model, env, ctx, { destructive });
  console.log();
  for (const step of steps) console.log(`${mark(step.op)} référence ${step.label}`);
  for (const w of warnings) console.log(`${styleText('yellow', '!')} ${w}`);
  for (const e of errors) console.log(`${styleText('red', '✗')} ${e}`);
  if (!steps.length && !errors.length) console.log(styleText('green', 'Références à jour.'));
  if (errors.length) throw new Error('Plan bloqué : corrige les erreurs ci-dessus.');

  if (push && steps.length) {
    if (!yes) {
      if (!process.stdin.isTTY) throw new Error('Confirmation impossible hors terminal : relance avec --yes.');
      if (!(await confirm('\nAppliquer ces changements ?', 'n'))) return;
    }
    for (const [i, step] of steps.entries()) {
      process.stdout.write(`[${i + 1}/${steps.length}] ${step.label}… `);
      try {
        await step.run(dv);
      } catch (e) {
        console.log(styleText('red', 'échec'));
        throw e;
      }
      console.log(styleText('green', '✓'));
    }
    env.refs = (await envReferences(dv, ctx.solution)).refs;
  }
  const { connections } = await listConnections(dv);
  showLinks(model, env.refs, connections);
  const states = model.map((ref) => linkState(env.refs.find((r) => r.connectionreferencelogicalname.toLowerCase() === ref.name), connections));
  if (states.some((s) => s.absent)) console.log(styleText('gray', '\n`pp connections push` crée les références absentes, `pp connections link` les lie à une connexion.'));
  else if (states.some((s) => !s.ok)) console.log(styleText('gray', '\n`pp connections link` lie les références à une connexion.'));
}

async function pullRefs(project, { yes }) {
  const { ctx, env } = await prepare(project);
  const { changes, data, write } = pull(project, env, ctx);
  console.log();
  for (const c of changes) console.log(`${mark(c.op)} ${c.label}`);
  if (!changes.length) return console.log(styleText('green', 'Rien à faire : connections.yaml est à jour.'));
  const removals = changes.filter((c) => c.op === '-').length;
  if (removals && !yes) {
    if (!process.stdin.isTTY) throw new Error('Confirmation impossible hors terminal : relance avec --yes.');
    console.log(styleText('yellow', `\n${removals} référence(s) absente(s) de la solution seront retirées du YAML. Si elles y ont été ajoutées sans \`pp connections push\`, elles seront perdues.`));
    if (!(await confirm('Écrire ces changements ?', 'n'))) return;
  }
  const { schemaErrors } = await import('../../validators/connections-schema/index.mjs');
  const invalid = schemaErrors(data);
  if (invalid.length) throw new Error(`YAML produit invalide, rien n'est écrit :\n${invalid.join('\n')}`);
  write();
  console.log(`\n${changes.length} changement(s) dans ${relative(project.root, project.paths.connections)}.`);
}

// Nouvelle connexion, sous le compte pa actif ou un autre (compte de service) : le compte actif est rétabli ensuite
async function createConnection(envId, connector, { otherAccount }) {
  const previous = otherAccount && await paAccount();
  closePrompt(); // pa lit lui-même le terminal
  try {
    if (otherAccount) {
      console.log('Connexion du compte dans le navigateur…');
      await paInteractive('auth', 'login');
    }
    console.log(`Création de la connexion ${connector} sous ${await paAccount()} (navigateur si le connecteur le demande)…`);
    return await paCreateConnection(envId, connector);
  } finally {
    if (previous) await pa('auth', 'switch', '--account', previous).catch(() => {});
  }
}

async function link(project, names) {
  if (!process.stdin.isTTY) throw new Error('pp connections link est interactif : lance-le dans un terminal.');
  const { dv, ctx, env, model } = await prepare(project);
  if (!await paAccount()) {
    if (!(await confirm('CLI pa non connectée. Se connecter maintenant ?'))) throw new Error('Connexion pa requise.');
    closePrompt();
    await paInteractive('auth', 'login');
  }
  const { envId, connections } = await listConnections(dv);
  if (!connections) throw new Error('Liste des connexions indisponible.');

  const byName = new Map(env.refs.map((r) => [r.connectionreferencelogicalname.toLowerCase(), r]));
  const { withPrefix } = naming(ctx.prefix);
  let targets;
  if (names.length) {
    targets = names.map((n) => {
      const ref = byName.get(n.toLowerCase()) ?? byName.get(withPrefix(n).toLowerCase());
      if (!ref) throw new Error(`Référence '${n}' absente de l'environnement : \`pp connections push\` la crée.`);
      return ref;
    });
  } else {
    const missing = model.filter((r) => !byName.has(r.name));
    if (missing.length) console.log(`${styleText('yellow', '!')} Absentes de l'environnement (\`pp connections push\` d'abord) : ${missing.map((r) => r.name).join(', ')}`);
    targets = model.map((r) => byName.get(r.name)).filter((r) => r && !linkState(r, connections).ok);
    if (!targets.length) return console.log(styleText('green', '\nToutes les références sont liées à une connexion active.'));
  }

  console.log(styleText('gray', `\nCompte pa actif : ${await paAccount()}`));
  const NEW = { label: 'Nouvelle connexion (compte pa actif)' };
  const OTHER = { label: 'Nouvelle connexion avec un autre compte (compte de service…)' };
  const SKIP = { label: 'Passer' };
  for (const ref of targets) {
    const connector = connectorName(ref.connectorid);
    console.log(`\n${styleText('bold', ref.connectionreferencelogicalname)} (${connector}) : ${linkState(ref, connections).text}`);
    const existing = connections.filter((c) => c.connector.toLowerCase() === connector.toLowerCase());
    const choice = await choose('Numéro', [...existing, NEW, OTHER, SKIP], (c) => c.label ?? `${c.displayName}  ${styleText('gray', `${c.createdBy ?? ''} ${c.status}`)}`);
    if (choice === SKIP) continue;
    const connectionId = choice === NEW || choice === OTHER ? await createConnection(envId, connector, { otherAccount: choice === OTHER }) : choice.id;
    await dv.patch(`connectionreferences(${ref.connectionreferenceid})`, { connectionid: connectionId });
    console.log(styleText('green', `✓ ${ref.connectionreferencelogicalname} liée à ${connectionId}`));
  }
}

export default async function connections(project, { args, yes, destructive }) {
  const [action = 'plan', ...rest] = args;
  if (action === 'pull') return pullRefs(project, { yes });
  if (action === 'link') return link(project, rest);
  if (!['plan', 'push'].includes(action)) throw new Error(`Action inconnue : ${action} (plan, push, pull ou link)`);
  return planOrPush(project, { push: action === 'push', yes, destructive });
}
