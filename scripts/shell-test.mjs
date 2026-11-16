// Test hors ligne de core/shell.mjs, de la ligne de commande az (core/auth.mjs) et de la lecture du projet
// (core/project.mjs) : arguments transmis intacts par cmd.exe, URL d'environnement validée, pp.local.json.
// node scripts/shell-test.mjs
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deepStrictEqual, throws } from 'node:assert';
import { installFakeCli } from './fake-cli.mjs';
import { azToken } from '../core/auth.mjs';
import { loadProject, writeLocal } from '../core/project.mjs';
import { spawnCli } from '../core/shell.mjs';

let failures = 0;
const check = async (label, fn) => {
  try {
    await fn();
    console.log(`ok    ${label}`);
  } catch (e) {
    failures++;
    console.log(`ÉCHEC ${label} : ${e.message}`);
  }
};

const tmp = mkdtempSync(join(tmpdir(), 'pp-shell-'));
const log = installFakeCli(tmp, ['echoargs', 'az']);
const lastCall = () => JSON.parse(readFileSync(log, 'utf8').trim().split('\n').at(-1));

// Arguments reçus par le programme lancé
async function received(args) {
  const child = spawnCli('echoargs', args);
  let out = '';
  child.stdout.on('data', (d) => (out += d));
  await new Promise((resolve) => child.on('close', resolve));
  return JSON.parse(out);
}

const ARGS = [
  'simple', 'a b', '', 'x&echo injecte&', 'a|b<c>d', 'a^b', '(x)', '%PATH%', '50%', '%OS%"q"&',
  'dit "bonjour"', 'C:\\dossier avec espace\\', 'a\\"b', 'é à', 'a,b;c=d', 'https://x&calc&.crm4.dynamics.com',
];
for (const arg of ARGS) {
  await check(`argument transmis tel quel : ${JSON.stringify(arg)}`, async () => deepStrictEqual(await received(['avant', arg, 'après']), ['avant', arg, 'après']));
}

await check('az : jeton demandé pour l\'origine de l\'environnement et le tenant', async () => {
  deepStrictEqual(await azToken('https://org.crm4.dynamics.com/chemin', 'tenant-1'), 'FAUX-JETON');
  deepStrictEqual(lastCall(), ['account', 'get-access-token', '--resource', 'https://org.crm4.dynamics.com', '--tenant', 'tenant-1', '--query', 'accessToken', '-o', 'tsv']);
});

const projectWith = (config, local) => {
  const root = mkdtempSync(join(tmp, 'projet-'));
  writeFileSync(join(root, 'pp.config.json'), JSON.stringify({ solution: 'Sol', ...config }));
  if (local) writeLocal(root, local);
  return loadProject({ root });
};

await check('URL d\'environnement : hôte ordinaire et adresse locale acceptés', () => {
  for (const url of ['https://org.crm4.dynamics.com/', 'http://localhost:5555', 'http://127.0.0.1:5555/', 'http://[::1]:5555/']) {
    deepStrictEqual(projectWith({ environments: { dev: url } }).envUrl, url);
  }
});

await check('URL d\'environnement : hôte à caractère spécial ou protocole inattendu refusés', () => {
  for (const url of ['https://x&calc&.crm4.dynamics.com/', 'https://x|y.crm4.dynamics.com/', 'file:///c:/x', 'pas une url']) {
    throws(() => projectWith({ environments: { dev: url } }).envUrl, /URL invalide/, url);
  }
});

await check('compte pac : pp.local.json, sinon pp.config.json, sinon aucun', () => {
  const inConfig = { user: 'a@x.fr', tenant: 't1' };
  const inLocal = { user: 'b@x.fr', tenant: 't2' };
  deepStrictEqual(projectWith({ pac: inConfig }, { pac: inLocal }).pac, inLocal);
  deepStrictEqual(projectWith({ pac: inConfig }).pac, inConfig);
  deepStrictEqual(projectWith({}).pac, undefined);
});

rmSync(tmp, { recursive: true, force: true });
if (failures) process.exit(1);
