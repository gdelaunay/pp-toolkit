// Faux pac / az pour les tests hors ligne : installFakeCli() pose des lanceurs en tête du PATH, qui
// rappellent ce fichier. Chaque appel est journalisé (FAKE_CLI_LOG, une ligne JSON d'arguments).
import { appendFileSync, chmodSync, copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SELF = 'fake-cli.mjs';

// Lanceurs <nom>.cmd (Windows) et <nom> (sh) dans dir/bin, ajouté en tête du PATH. Renvoie le journal des appels.
// Ce fichier est copié à côté d'eux : un .cmd ne lit pas un chemin accentué écrit en UTF-8.
export function installFakeCli(dir, names) {
  const bin = join(dir, 'bin');
  mkdirSync(bin, { recursive: true });
  copyFileSync(fileURLToPath(import.meta.url), join(bin, SELF));
  for (const name of names) {
    writeFileSync(join(bin, `${name}.cmd`), `@"${process.execPath}" "%~dp0${SELF}" ${name} %*\r\n`);
    writeFileSync(join(bin, name), `#!/bin/sh\nexec "${process.execPath}" "$(dirname "$0")/${SELF}" ${name} "$@"\n`);
    chmodSync(join(bin, name), 0o755);
  }
  process.env.PATH = `${bin}${delimiter}${process.env.PATH}`;
  process.env.FAKE_CLI_LOG = join(dir, 'cli.log');
  return process.env.FAKE_CLI_LOG;
}

const option = (args, name) => args[args.indexOf(name) + 1];
const empty = (dir) => {
  for (const entry of readdirSync(dir)) rmSync(join(dir, entry), { recursive: true, force: true });
};

function main([name, ...args]) {
  if (process.env.FAKE_CLI_LOG) appendFileSync(process.env.FAKE_CLI_LOG, JSON.stringify(args) + '\n');
  const command = `${name} ${args.slice(0, 2).join(' ')}`;
  if (name === 'echoargs') return console.log(JSON.stringify(args));
  if (command === 'az account get-access-token') return console.log('FAUX-JETON');
  // Comme pac : le dossier des sources est vidé avant l'extraction
  if (command === 'pac canvas unpack') {
    const sources = option(args, '--sources');
    mkdirSync(sources, { recursive: true });
    empty(sources);
    mkdirSync(join(sources, 'Src'));
    writeFileSync(join(sources, 'Src', 'App.pa.yaml'), 'App:\n');
    return;
  }
  // FAKE_PAC_FAIL=sync : dossier vidé puis échec, comme un sync interrompu par une erreur
  if (command === 'pac solution sync') {
    const folder = option(args, '--solution-folder');
    if (process.env.FAKE_PAC_FAIL === 'sync') {
      empty(folder);
      console.error('Error: sync en échec (faux pac)');
      process.exit(1);
    }
    writeFileSync(join(folder, 'synced.txt'), 'ok');
    return;
  }
  console.error(`faux ${name} : commande non prévue (${args.join(' ')})`);
  process.exit(1);
}

if (basename(process.argv[1]) === SELF) main(process.argv.slice(2));
