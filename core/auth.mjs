// Connexions : profil pac (toutes les commandes en ligne) et Azure CLI (jeton pour la Web API Dataverse)
// Si une connexion manque, on propose de la lancer au lieu d'échouer (sauf hors terminal, ex. CI).
import { spawn, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { styleText } from 'node:util';
import { pac, pacOutput } from './pac.mjs';
import { closePrompt, confirm } from './prompt.mjs';

const isWindows = process.platform === 'win32';
const interactive = () => process.stdin.isTTY;

const has = (cmd) => spawnSync(`${cmd} --version`, { shell: true, stdio: 'ignore' }).status === 0;

// pac est indispensable ; az ne sert qu'à la création de tables
export function checkTools() {
  if (!has('pac')) throw new Error('pac introuvable : installer Power Platform CLI (https://aka.ms/PowerAppsCLI)');
  if (!has('az')) console.log(styleText('yellow', 'az introuvable : requis pour la création de tables (https://aka.ms/installazurecli)'));
}

// Tenant du profil pac actif. Lu dans le fichier des profils de pac : `pac auth who` peut prendre 30 s.
// Format non documenté : en cas de doute, repli sur `pac auth who`.
async function pacTenant() {
  try {
    const base = process.env.LOCALAPPDATA ?? join(homedir(), '.local', 'share');
    const profiles = JSON.parse(readFileSync(join(base, 'Microsoft', 'PowerAppsCLI', 'authprofiles_v2.json'), 'utf8'));
    const tenant = profiles.Current?.UNIVERSAL?.TenantId;
    if (tenant) return tenant;
  } catch {}
  const who = await pacOutput('auth', 'who').catch(() => '');
  return who.match(/^Tenant Id:\s*(\S+)/m)?.[1];
}

// Profil pac actif, sinon proposition de connexion. Renvoie le tenant (réutilisé pour az).
export async function ensurePac() {
  const tenant = await pacTenant();
  if (tenant) return tenant;

  if (!interactive()) throw new Error('Aucun profil pac actif : lance `pac auth create`.');
  if (!(await confirm('Aucun profil pac actif. Se connecter maintenant ?'))) throw new Error('Connexion pac requise.');
  await pac('auth', 'create');
  return ensurePac();
}

// az est un az.cmd sous Windows : passage par le shell, arguments sans espaces ni caractères spéciaux
function az(args, { inherit = false } = {}) {
  const child = isWindows
    ? spawn(['az', ...args].join(' '), { shell: true, stdio: inherit ? 'inherit' : 'pipe' })
    : spawn('az', args, { stdio: inherit ? 'inherit' : 'pipe' });
  let out = '';
  let err = '';
  child.stdout?.on('data', (d) => (out += d));
  child.stderr?.on('data', (d) => (err += d));
  return new Promise((resolve, reject) => {
    child.on('error', () => reject(new Error('az introuvable : installer Azure CLI (https://aka.ms/installazurecli)')));
    child.on('close', (code) => (code === 0 ? resolve(out) : reject(new Error(err.trim() || `az ${args[0]} a échoué (code ${code})`))));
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
    if (/introuvable/.test(e.message)) throw e;
    if (!interactive()) throw new Error(`Jeton az indisponible : lance \`az login --allow-no-subscriptions${tenant ? ` --tenant ${tenant}` : ''}\`.\n${e.message}`);
    console.log(styleText('yellow', `Pas de session az valide pour ${resource}.`));
    if (!(await confirm('Se connecter avec az login ?'))) throw new Error('Connexion az requise.');
    closePrompt(); // az login lit lui-même stdin (choix du tenant)
    await az(['login', '--allow-no-subscriptions', ...tenantArgs], { inherit: true });
    return (await az(['account', 'get-access-token', '--resource', resource, ...tenantArgs, '--query', 'accessToken', '-o', 'tsv'])).trim();
  }
}

// Compte az connecté (pour status), sans proposer de connexion
export async function azAccount() {
  try {
    return (await az(['account', 'show', '--query', 'user.name', '-o', 'tsv'])).trim() || undefined;
  } catch {
    return undefined;
  }
}
