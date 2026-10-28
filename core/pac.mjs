import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { styleText } from 'node:util';

const isWindows = process.platform === 'win32';

// Sous Windows, pac est un pac.cmd : il faut passer par le shell, donc quoter nous-mêmes
const quote = (arg) => (/[\s"&|<>^()]/.test(arg) ? `"${arg.replace(/"/g, '""')}"` : arg);

const spawnPac = (args) =>
  isWindows ? spawn(['pac', ...args.map(quote)].join(' '), { shell: true }) : spawn('pac', args);

// Variante silencieuse qui renvoie la sortie (ex. listes en --json)
export function pacOutput(...args) {
  const child = spawnPac(args);
  let out = '';
  child.stdout.on('data', (d) => (out += d));
  child.stderr.on('data', (d) => (out += d));
  return new Promise((resolve, reject) => {
    child.on('error', (e) => reject(new Error(`pac introuvable ou non lançable : ${e.message}`)));
    child.on('close', (code) => {
      if (code !== 0 || /^\s*Error:/m.test(out)) reject(new Error(`pac ${args.join(' ')} a échoué :\n${out.trim()}`));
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
    child.on('error', (e) => reject(new Error(`pac introuvable ou non lançable : ${e.message}`)));
    child.on('close', (code) => {
      if (code !== 0) reject(new Error(`pac a échoué (code ${code})`));
      else if (failed) reject(new Error('pac a échoué (erreur ci-dessus, malgré un code de sortie 0)'));
      else resolve();
    });
  });
}
