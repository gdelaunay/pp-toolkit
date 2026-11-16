// Garde-fou de npm publish (prepublishOnly) : arbre Git propre, lint et tests hors ligne réussis.
// Le moteur est ensuite compilé par prepack. node scripts/prepublish.mjs
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
// npm est un npm.cmd sous Windows : passage par le shell, commande fixe
const run = (command) => spawnSync(command, { cwd: root, stdio: 'inherit', shell: true }).status === 0;

// Fichiers suivis ou non ignorés : ce qui partirait dans le paquet sans être committé
const status = spawnSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' });
if (status.status !== 0) {
  console.error('Publication refusée : état Git illisible (git absent ou hors dépôt).');
  process.exit(1);
}
if (status.stdout.trim()) {
  console.error(`Publication refusée : changements non committés.\n${status.stdout}`);
  process.exit(1);
}
if (!run('npm run lint')) {
  console.error('Publication refusée : erreurs de lint.');
  process.exit(1);
}
if (!run('npm test')) {
  console.error('Publication refusée : tests en échec.');
  process.exit(1);
}
