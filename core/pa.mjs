// CLI Power Apps (pa, dépendance npm du toolkit) : connexions aux connecteurs, comptes pa.
// Lancée avec le Node courant : pas de pa.cmd ni de shell sous Windows.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { tr } from './i18n.mjs';

// Résolu comme une dépendance : imbriquée (installation globale) ou remontée (projet, pnpm, npx)
function paBin() {
  try {
    const manifest = createRequire(import.meta.url).resolve('@microsoft/power-apps-cli/package.json');
    return join(dirname(manifest), JSON.parse(readFileSync(manifest, 'utf8')).bin.pa);
  } catch {
    throw new Error(tr`CLI pa absente : réinstalle le toolkit (\`npm i -g @gdelaunay/pp-toolkit\`).`);
  }
}

// inherit : terminal laissé à pa (questions, connexion dans le navigateur) ; stdout capté sauf pour 'all'
function run(args, { inherit } = {}) {
  const bin = paBin();
  const stdio = inherit === 'all' ? 'inherit' : inherit ? ['inherit', 'pipe', 'inherit'] : ['ignore', 'pipe', 'pipe'];
  const child = spawn(process.execPath, [bin, ...args], { stdio });
  let out = '';
  let err = '';
  child.stdout?.on('data', (d) => (out += d));
  child.stderr?.on('data', (d) => (err += d));
  return new Promise((resolve, reject) => {
    child.on('error', (e) => reject(new Error(tr`pa non lançable : ${e.message}`)));
    child.on('close', (code) => resolve({ code, out, err }));
  });
}

// Commande en --json : renvoie la réponse, erreur si success est faux
export const pa = (...args) => json(args, ['--non-interactive']);

async function json(args, extra, options) {
  const { code, out, err } = await run([...args, '--json', ...extra], options);
  let data;
  try {
    data = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1));
  } catch {
    throw new Error(tr`pa ${args.join(' ')} a échoué (code ${code}) :\n${(out + err).trim()}`);
  }
  if (data.success === false) throw new Error(`pa ${args.join(' ')} : ${data.errorMessage ?? tr`échec (code ${code})`}`);
  return data;
}

// Commande interactive (connexion dans le navigateur)
export async function paInteractive(...args) {
  const { code } = await run(args, { inherit: 'all' });
  if (code !== 0) throw new Error(tr`pa ${args.join(' ')} a échoué (code ${code})`);
}

// Compte pa actif, undefined si aucun
export async function paAccount() {
  const status = await pa('auth', 'status').catch(() => undefined);
  return status?.signedIn ? status.activeAccount?.username : undefined;
}

// Connexions de l'environnement : { id, connector, displayName, status, createdBy }
export async function paConnections(environmentId) {
  const { items } = await pa('connection', 'list', '--environment-id', environmentId);
  return items.map((c) => ({
    id: c.name,
    connector: c.properties.apiId.split('/').pop(),
    displayName: c.properties.displayName,
    status: c.properties.statuses?.[0]?.status ?? 'Inconnu',
    createdBy: c.properties.createdBy?.userPrincipalName,
  }));
}

// Crée une connexion (connexion OAuth dans le navigateur si le connecteur l'exige) : renvoie son id
export async function paCreateConnection(environmentId, connector, displayName) {
  const args = ['connection', 'create', '--environment-id', environmentId, '--connector', connector];
  if (displayName) args.push('--display-name', displayName);
  // Pas de --non-interactive : pa refuse alors toute connexion dans le navigateur
  const created = await json(args, [], { inherit: true });
  if (!created.connectionId) throw new Error(tr`pa connection create : id de connexion absent de la réponse`);
  return created.connectionId;
}
