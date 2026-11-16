import { spawnSync } from 'node:child_process';
import { styleText } from 'node:util';
import { components } from '../../components/index.mjs';
import { confirmApply } from '../../core/prompt.mjs';
import { pullSolution } from '../../core/solution.mjs';
import { tr } from '../../core/i18n.mjs';

// Le pull remplace solutions/, apps/ et libraries/ : confirmation s'ils portent du travail non committé.
// Hors dépôt Git (ou sans git), rien à vérifier.
async function confirmOverwrite(project, yes) {
  const git = spawnSync('git', ['status', '--porcelain', '--', 'solutions', 'apps', 'libraries'], { cwd: project.root, encoding: 'utf8' });
  const changes = git.status === 0 ? git.stdout.split('\n').filter(Boolean) : [];
  if (!changes.length) return true;
  console.log(styleText('yellow', tr`${changes.length} changement(s) non committé(s) que le pull peut écraser :`));
  for (const line of changes.slice(0, 10)) console.log(`  ${line}`);
  if (changes.length > 10) console.log(tr`  … et ${changes.length - 10} autre(s)`);
  return confirmApply(tr`Lancer le pull quand même ?`, { yes });
}

export const online = true;

export default async function pull(project, { yes } = {}) {
  if (!(await confirmOverwrite(project, yes))) return;
  await pullSolution(project);
  for (const component of components) await component.afterPull?.(project);
}
