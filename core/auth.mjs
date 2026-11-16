// Connexions : profil pac (toutes les commandes en ligne) et Azure CLI (jeton pour la Web API Dataverse)
// Si une connexion manque, on propose de la lancer au lieu d'échouer (sauf hors terminal, ex. CI).
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { styleText } from 'node:util';
import { pac, pacOutput } from './pac.mjs';
import { closePrompt, confirm } from './prompt.mjs';
import { spawnCli } from './shell.mjs';
import { engineTarget, hasEngineRuntime } from '../engine/fx/index.mjs';
import { tr } from './i18n.mjs';

const interactive = () => process.stdin.isTTY;

const has = (cmd) => spawnSync(`${cmd} --version`, { shell: true, stdio: 'ignore' }).status === 0;

// pac est indispensable ; az ne sert qu'aux modules Dataverse, le runtime .NET qu'à la validation des formules
export function checkTools() {
  if (!has('pac')) throw new Error(tr`pac introuvable : installer Power Platform CLI (https://aka.ms/PowerAppsCLI)`);
  if (!has('az')) console.log(styleText('yellow', tr`az introuvable : requis pour la création de tables (https://aka.ms/installazurecli)`));
  if (!hasEngineRuntime()) {
    console.log(styleText('yellow', tr`Runtime .NET ${engineTarget} ou plus récent introuvable : requis pour valider les formules Power Fx (https://dotnet.microsoft.com/download)`));
  }
}

// Profils pac, lus dans leur fichier : `pac auth who` peut prendre 30 s. Format non documenté : undefined s'il change.
// Compte d'un profil : { user, tenant }. L'ordre de Profiles est celui de `pac auth list` (index à partir de 1).
function pacProfiles() {
  try {
    const base = process.env.LOCALAPPDATA ?? join(homedir(), '.local', 'share');
    const file = JSON.parse(readFileSync(join(base, 'Microsoft', 'PowerAppsCLI', 'authprofiles_v2.json'), 'utf8'));
    const account = (p) => p?.TenantId && { user: p.User, tenant: p.TenantId };
    if (!Array.isArray(file.Profiles)) return undefined;
    return { current: account(file.Current?.UNIVERSAL), profiles: file.Profiles.map(account) };
  } catch {
    return undefined;
  }
}

const sameAccount = (a, b) => !!a && !!b && a.tenant === b.tenant && a.user?.toLowerCase() === b.user?.toLowerCase();

// Compte du profil pac actif (écrit dans pp.local.json)
export const currentPacAccount = () => pacProfiles()?.current;

async function pacTenant() {
  const tenant = pacProfiles()?.current?.tenant;
  if (tenant) return tenant;
  const who = await pacOutput('auth', 'who').catch(() => '');
  return who.match(/^Tenant Id:\s*(\S+)/m)?.[1];
}

// Le profil pac actif est global à la machine : s'il n'est pas celui du projet, on sélectionne celui du projet
async function selectProjectProfile(account) {
  const file = pacProfiles();
  if (!file || sameAccount(file.current, account)) return;
  const index = file.profiles.findIndex((p) => sameAccount(p, account));
  if (index < 0) throw new Error(tr`Aucun profil pac pour ${account.user} (tenant ${account.tenant}), compte de ce projet : lance \`pac auth create --tenant ${account.tenant}\`.`);
  console.log(styleText('gray', tr`Profil pac du projet sélectionné : ${account.user}`));
  await pacOutput('auth', 'select', '--index', String(index + 1));
}

// Profil pac du projet (account : project.pac, absent tant qu'aucune commande en ligne n'a réussi sur ce poste), sinon le profil actif,
// sinon proposition de connexion. Renvoie le tenant (réutilisé pour az).
export async function ensurePac(account) {
  if (account) await selectProjectProfile(account);
  const tenant = await pacTenant();
  if (tenant) return tenant;

  if (!interactive()) throw new Error(tr`Aucun profil pac actif : lance \`pac auth create\`.`);
  if (!(await confirm(tr`Aucun profil pac actif. Se connecter maintenant ?`))) throw new Error(tr`Connexion pac requise.`);
  await pac('auth', 'create');
  return ensurePac();
}

function az(args, { inherit = false } = {}) {
  const child = spawnCli('az', args, { stdio: inherit ? 'inherit' : 'pipe' });
  let out = '';
  let err = '';
  child.stdout?.on('data', (d) => (out += d));
  child.stderr?.on('data', (d) => (err += d));
  return new Promise((resolve, reject) => {
    child.on('error', () => reject(Object.assign(new Error(tr`az introuvable : installer Azure CLI (https://aka.ms/installazurecli)`), { missing: true })));
    child.on('close', (code) => (code === 0 ? resolve(out) : reject(new Error(err.trim() || tr`az ${args[0]} a échoué (code ${code})`))));
  });
}

// Jeton d'accès à l'environnement, dans le tenant du profil pac.
// --allow-no-subscriptions : un tenant Power Platform n'a souvent aucun abonnement Azure, et sans cette option az login n'enregistre aucun compte.
export async function azToken(envUrl, tenant) {
  const resource = new URL(envUrl).origin;
  const tenantArgs = tenant ? ['--tenant', tenant] : [];
  try {
    return (await az(['account', 'get-access-token', '--resource', resource, ...tenantArgs, '--query', 'accessToken', '-o', 'tsv'])).trim();
  } catch (e) {
    if (e.missing) throw e;
    if (!interactive()) throw new Error(tr`Jeton az indisponible : lance \`az login --allow-no-subscriptions${tenant ? ` --tenant ${tenant}` : ''}\`.\n${e.message}`);
    console.log(styleText('yellow', tr`Pas de session az valide pour ${resource}.`));
    if (!(await confirm(tr`Se connecter avec az login ?`))) throw new Error(tr`Connexion az requise.`);
    closePrompt(); // az login lit lui-même stdin (choix du tenant)
    await az(['login', '--allow-no-subscriptions', ...tenantArgs], { inherit: true });
    return (await az(['account', 'get-access-token', '--resource', resource, ...tenantArgs, '--query', 'accessToken', '-o', 'tsv'])).trim();
  }
}

// Compte az connecté sur le tenant (celui dont pp tables prendra le jeton), sans proposer de connexion. Pour status.
export async function azAccount(tenant) {
  try {
    const accounts = JSON.parse(await az(['account', 'list', '--all', '-o', 'json']));
    return accounts.find((a) => !tenant || a.tenantId === tenant)?.user?.name;
  } catch {
    return undefined;
  }
}
