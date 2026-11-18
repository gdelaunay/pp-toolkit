// pp flows [plan|new|activate] : flows cloud de la solution (Workflows/), état dans l'environnement, activation après import
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { styleText } from 'node:util';
import { parseDocument } from 'yaml';
import { environmentId, envReferences, linkState, readSpec } from '../../core/connections.mjs';
import { connect } from '../../core/dataverse.mjs';
import { ensureConnectors, fetchConnector, fetchConnectors, writeConnector, writeConnectors } from '../../core/flows-connectors.mjs';
import { STATES, envFlows, localFlows, workflowsDir } from '../../core/flows.mjs';
import { paConnections } from '../../core/pa.mjs';
import { solutionSrc } from '../../core/solution.mjs';
import { naming, solutionContext } from '../../core/tables.mjs';
import { tr } from '../../core/i18n.mjs';

const TEMPLATES = join(import.meta.dirname, '../../templates/flows');
const DATAVERSE = 'shared_commondataserviceforapps';
const xmlText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const crlf = (s) => s.replace(/\r?\n/g, '\r\n');

async function prepare(project) {
  const flows = localFlows(project);
  console.log(styleText('gray', tr`\nConnexion à ${project.envUrl}…`));
  const dv = await connect(project);
  await ensureConnectors(project, flows, () => environmentId(dv));
  const ctx = await solutionContext(dv, project.solution);
  const [env, { refs }] = await Promise.all([envFlows(dv, flows.map((f) => f.id)), envReferences(dv, ctx.solution)]);
  let connections;
  try {
    connections = await paConnections(await environmentId(dv));
  } catch (e) {
    console.log(tr`${styleText('yellow', '!')} Connexions illisibles (${e.message.split('\n')[0]}) : liaisons non vérifiées. \`pa auth login\` connecte la CLI pa.`);
  }
  const byName = new Map(refs.map((r) => [r.connectionreferencelogicalname.toLowerCase(), r]));
  // Références d'un flow pas prêtes : absentes, non liées ou connexion en erreur
  const blocking = (flow) => flow.refs.map((name) => ({ name, state: linkState(byName.get(name), connections) })).filter((r) => !r.state.ok);
  return { dv, flows, env, blocking };
}

export async function plan(project) {
  const { flows, env, blocking } = await prepare(project);
  if (!flows.length) return console.log(tr`\nAucun flow dans la solution. \`pp flows new <Nom>\` en crée un.`);
  console.log();
  for (const flow of flows) {
    const row = env.get(flow.id);
    const state = row ? STATES[row.statecode] ?? tr`état ${row.statecode}` : tr`absent de l'environnement`;
    const ok = row?.statecode === 1;
    console.log(`${ok ? styleText('green', '✓') : styleText('yellow', '!')} ${flow.name.padEnd(32)} ${state}`);
    for (const r of blocking(flow)) console.log(styleText('gray', `    ${r.name} : ${r.state.text}`));
  }
  if (flows.some((f) => !env.has(f.id))) console.log(styleText('gray', tr`\n\`pp push\` importe les flows absents.`));
  if (flows.some((f) => env.get(f.id)?.statecode === 0)) console.log(styleText('gray', tr`\n\`pp flows activate\` active les flows désactivés.`));
}

export async function activate(project, names) {
  const { dv, flows, env, blocking } = await prepare(project);
  let targets;
  if (names.length) {
    targets = names.map((n) => {
      const flow = flows.find((f) => f.name.toLowerCase() === n.toLowerCase());
      if (!flow) throw new Error(tr`Flow '${n}' absent de la solution locale (${flows.map((f) => f.name).join(', ') || tr`aucun flow`})`);
      return flow;
    });
  } else {
    targets = flows.filter((f) => env.get(f.id)?.statecode !== 1);
    if (!targets.length) return console.log(styleText('green', tr`\nTous les flows sont activés.`));
  }
  console.log();
  let failed = 0;
  for (const flow of targets) {
    const row = env.get(flow.id);
    if (!row) {
      console.log(tr`${styleText('red', '✗')} ${flow.name} : absent de l'environnement (\`pp push\` d'abord)`);
      failed++;
      continue;
    }
    if (row.statecode === 1) {
      console.log(tr`${styleText('green', '✓')} ${flow.name} : déjà activé`);
      continue;
    }
    const blocked = blocking(flow);
    if (blocked.length) {
      console.log(tr`${styleText('red', '✗')} ${flow.name} : références pas prêtes (\`pp connections\`)`);
      for (const r of blocked) console.log(styleText('gray', `    ${r.name} : ${r.state.text}`));
      failed++;
      continue;
    }
    try {
      await dv.patch(`workflows(${flow.id})`, { statecode: 1, statuscode: 2 });
      console.log(tr`${styleText('green', '✓')} ${flow.name} activé`);
    } catch (e) {
      // Message brut : il nomme en général la connexion fautive
      console.log(`${styleText('red', '✗')} ${flow.name} : ${e.message}`);
      failed++;
    }
  }
  if (failed) throw new Error(tr`${failed} flow(s) non activé(s).`);
}

// Référentiel des connecteurs : liste (refresh) ou opérations d'un connecteur (get)
async function connectors(project, [action, ...names]) {
  if (!['refresh', 'get'].includes(action) || (action === 'get' && !names.length)) throw new Error(tr`Usage : pp flows connectors refresh | get <shared_x…>`);
  console.log(styleText('gray', tr`
Connexion à ${project.envUrl}…`));
  const envId = await environmentId(await connect(project));
  if (action === 'refresh') {
    const list = await fetchConnectors(project, envId);
    const file = writeConnectors(project, list);
    return console.log(styleText('green', tr`${list.length} connecteurs dans ${relative(project.root, file)}.`));
  }
  for (const name of names) {
    const connector = await fetchConnector(project, envId, name);
    const file = writeConnector(project, connector);
    console.log(tr`${styleText('green', '✓')} ${name} (${connector.displayName}) : ${Object.keys(connector.operations).length} opérations dans ${relative(project.root, file)}`);
  }
}

// Référence Dataverse du modèle : celle de connections.yaml, sinon ajoutée (Name: Dataverse)
function dataverseReference(project, prefix) {
  const { withPrefix } = naming(prefix);
  const existing = readSpec(project).find((r) => r.Connector === DATAVERSE);
  if (existing) return withPrefix(existing.Name).toLowerCase();
  const file = project.paths.connections;
  const doc = parseDocument(existsSync(file) ? readFileSync(file, 'utf8') : 'ConnectionReferences: []\n');
  if (!doc.has('ConnectionReferences')) doc.set('ConnectionReferences', doc.createNode([]));
  const seq = doc.get('ConnectionReferences');
  seq.flow = false;
  seq.add(doc.createNode({ Name: 'Dataverse', Connector: DATAVERSE }));
  writeFileSync(file, doc.toString());
  console.log(tr`Référence Dataverse ajoutée à ${relative(project.root, file)} : \`pp connections push\` puis \`pp connections link\`.`);
  return withPrefix('Dataverse').toLowerCase();
}

async function create(project, [displayName], { template = 'manual' }) {
  if (!displayName) throw new Error(tr`Usage : pp flows new <Nom> [--template manual|schedule|dataverse]`);
  const templates = readdirSync(TEMPLATES).map((f) => f.replace(/\.json$/, ''));
  if (!templates.includes(template)) throw new Error(tr`Modèle inconnu : ${template} (${templates.join(', ')})`);
  if (localFlows(project).some((f) => f.name.toLowerCase() === displayName.toLowerCase())) throw new Error(tr`Le flow ${displayName} existe déjà.`);
  const slug = displayName.normalize('NFD').replace(/[^A-Za-z0-9_-]/g, '');
  if (!slug) throw new Error(tr`Nom invalide : ${displayName}`);
  const src = solutionSrc(project);
  const solutionXml = join(src, 'Other', 'Solution.xml');
  const xml = readFileSync(solutionXml, 'utf8');
  const prefix = xml.match(/<CustomizationPrefix>([^<]+)</)?.[1];
  if (!prefix) throw new Error(tr`${relative(project.root, solutionXml)} : préfixe de l'éditeur introuvable`);

  let definition = readFileSync(join(TEMPLATES, `${template}.json`), 'utf8');
  if (definition.includes('{{reference}}')) definition = definition.replace('{{reference}}', dataverseReference(project, prefix));
  const id = randomUUID();
  const file = `${slug}-${id.toUpperCase()}.json`;
  const dir = workflowsDir(project);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, file), crlf(definition.trimEnd()));
  const name = xmlText(displayName);
  // Comme les flows exportés du maker (BOM, CRLF) ; StateCode ignoré à l'import : le flow arrive désactivé
  writeFileSync(join(dir, `${file}.data.xml`), `\uFEFF${crlf(`<?xml version="1.0" encoding="utf-8"?>
<Workflow WorkflowId="{${id}}" Name="${name}" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <JsonFileName>/Workflows/${file}</JsonFileName>
  <Type>1</Type>
  <Subprocess>0</Subprocess>
  <Category>5</Category>
  <Mode>0</Mode>
  <Scope>4</Scope>
  <OnDemand>0</OnDemand>
  <TriggerOnCreate>0</TriggerOnCreate>
  <TriggerOnDelete>0</TriggerOnDelete>
  <AsyncAutodelete>0</AsyncAutodelete>
  <SyncWorkflowLogOnFailure>0</SyncWorkflowLogOnFailure>
  <StateCode>1</StateCode>
  <StatusCode>2</StatusCode>
  <RunAs>1</RunAs>
  <IsTransacted>1</IsTransacted>
  <IntroducedVersion>1.0</IntroducedVersion>
  <IsCustomizable>1</IsCustomizable>
  <IsCustomProcessingStepAllowedForOtherPublishers>1</IsCustomProcessingStepAllowedForOtherPublishers>
  <ModernFlowType>0</ModernFlowType>
  <PrimaryEntity>none</PrimaryEntity>
  <LocalizedNames>
    <LocalizedName languagecode="1033" description="${name}" />
  </LocalizedNames>
</Workflow>`)}`);
  const root = `<RootComponent type="29" id="{${id}}" behavior="0" />`;
  writeFileSync(solutionXml, xml.replace(/(\s*)<\/RootComponents>/, (m, indent) => `${indent}  ${root}${m}`));
  console.log(styleText('green', tr`\nFlow ${displayName} créé (${template}) : ${relative(project.root, join(dir, file))}`)
    + tr`\n\`pp validate\`, \`pp push\`, puis \`pp flows activate\`.`);
}

// new travaille sur les fichiers
export const online = ([action]) => action !== 'new';

export default async function flows(project, { args, template }) {
  const [action = 'plan', ...rest] = args;
  if (action === 'plan') return plan(project);
  if (action === 'new') return create(project, rest, { template });
  if (action === 'activate') return activate(project, rest);
  if (action === 'connectors') return connectors(project, rest);
  throw new Error(tr`Action inconnue : pp flows ${action} (plan, new, activate ou connectors)`);
}
