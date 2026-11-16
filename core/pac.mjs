import { createInterface } from 'node:readline';
import { styleText } from 'node:util';
import { spawnCli } from './shell.mjs';
import { tr } from './i18n.mjs';

const spawnPac = (args) => spawnCli('pac', args);

// Variante silencieuse qui renvoie la sortie (ex. listes en --json)
export function pacOutput(...args) {
  const child = spawnPac(args);
  let out = '';
  child.stdout.on('data', (d) => (out += d));
  child.stderr.on('data', (d) => (out += d));
  return new Promise((resolve, reject) => {
    child.on('error', (e) => reject(new Error(tr`pac introuvable ou non lançable : ${e.message}`)));
    child.on('close', (code) => {
      if (code !== 0 || /^\s*Error:/m.test(out)) reject(new Error(tr`pac ${args.join(' ')} a échoué :\n${out.trim()}`));
      else resolve(out);
    });
  });
}

export function pac(...args) {
  console.log(styleText('gray', `> pac ${args.join(' ')}`));
  const child = spawnPac(args);

  // pac peut sortir en code 0 malgré une erreur (ex. import AppLeaseConflict) : on surveille aussi les lignes "Error:"
  let failed = false;
  const relay = (stream, out) =>
    createInterface({ input: stream }).on('line', (line) => {
      if (/newer version of Microsoft\.PowerApps\.CLI/.test(line)) return;
      if (/^\s*Error:/.test(line)) failed = true;
      out.write(line + '\n');
    });
  relay(child.stdout, process.stdout);
  relay(child.stderr, process.stderr);

  return new Promise((resolve, reject) => {
    child.on('error', (e) => reject(new Error(tr`pac introuvable ou non lançable : ${e.message}`)));
    child.on('close', (code) => {
      if (code !== 0) reject(new Error(tr`pac a échoué (code ${code})`));
      else if (failed) reject(new Error(tr`pac a échoué (erreur ci-dessus, malgré un code de sortie 0)`));
      else resolve();
    });
  });
}
