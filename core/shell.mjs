// Lancement de pac et az. Sous Windows ce sont des .cmd : passage par cmd.exe, arguments échappés ici.
import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';

// Argument pour cmd.exe : entre guillemets dès qu'il porte un caractère spécial. Un % reste actif entre
// guillemets (expansion de variable) : il en est sorti et précédé d'un ^.
export function quote(arg) {
  if (arg !== '' && !/[\s"&|<>^()%]/.test(arg)) return arg;
  // Antislashs doublés devant un guillemet (y compris celui de fin), sinon le programme lit \" comme un guillemet
  const quoted = `"${arg.replace(/(\\*)"/g, '$1$1""').replace(/(\\+)$/, '$1$1')}"`;
  return quoted.replace(/%/g, '"^%"');
}

export const spawnCli = (name, args, options = {}) =>
  isWindows ? spawn([name, ...args.map(quote)].join(' '), { ...options, shell: true }) : spawn(name, args, options);
