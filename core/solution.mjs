import { existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { cp } from 'node:fs/promises';
import { styleText } from 'node:util';
import { basename, dirname, join, relative } from 'node:path';
import { walk } from './fs.mjs';
import { pac } from './pac.mjs';
import { confirm } from './prompt.mjs';
import { tr } from './i18n.mjs';

// Racine SolutionPackager = dossier parent de Other/Solution.xml
export function solutionSrc(project) {
  const xml = existsSync(project.paths.solution) &&
    walk(project.paths.solution).find((f) => basename(f) === 'Solution.xml' && basename(dirname(f)) === 'Other');
  if (!xml) throw new Error(tr`Solution '${project.solution}' introuvable en local : lance d'abord 'pull'.`);
  return dirname(dirname(xml));
}

async function restore(project, backup) {
  rmSync(project.paths.solution, { recursive: true, force: true });
  await cp(backup, project.paths.solution, { recursive: true });
  rmSync(backup, { recursive: true, force: true });
}

export async function pullSolution(project) {
  const { paths, solution, envUrl } = project;
  const backup = join(paths.out, `${solution}.sync-backup`);
  // Copie de secours encore là : le sync précédent a été coupé avant la fin, le dossier de la solution est suspect
  if (existsSync(backup)) {
    console.log(styleText('yellow', tr`Le pull précédent a été interrompu : copie de la solution d'avant ce pull trouvée dans ${relative(project.root, backup)}.`));
    if (process.stdin.isTTY && !(await confirm(tr`La restaurer avant de continuer ?`))) {
      throw new Error(tr`Pull annulé. Pour garder solutions/${solution} tel quel, supprime ${relative(project.root, backup)}.`);
    }
    await restore(project, backup);
    console.log(styleText('yellow', tr`Solution locale '${solution}' restaurée.`));
  }
  if (existsSync(paths.solution) && !isHealthy(project)) {
    console.log(styleText('yellow', tr`Solution locale '${solution}' incomplète (Other/Solution.xml absent) : suppression et clone.`));
    rmSync(paths.solution, { recursive: true, force: true });
  }
  if (!existsSync(paths.solution)) {
    await pac('solution', 'clone', '--name', solution, '--outputDirectory', paths.solutions, '--environment', envUrl, '--packagetype', 'Both');
    return;
  }
  // sync vide le dossier avant d'extraire : on garde une copie pour revenir en arrière s'il plante.
  // Copiée sous un nom provisoire puis renommée : une copie de secours présente est toujours complète.
  const partial = `${backup}.partial`;
  rmSync(partial, { recursive: true, force: true });
  await cp(paths.solution, partial, { recursive: true });
  renameSync(partial, backup);
  try {
    await pac('solution', 'sync', '--solution-folder', paths.solution, '--environment', envUrl, '--packagetype', 'Both');
  } catch (e) {
    await restore(project, backup);
    console.log(styleText('yellow', tr`Solution locale '${solution}' restaurée telle qu'avant le sync.`));
    throw e;
  }
  rmSync(backup, { recursive: true, force: true });
}

function isHealthy(project) {
  try {
    solutionSrc(project);
    return true;
  } catch {
    return false;
  }
}

export async function packSolution(project) {
  mkdirSync(project.paths.out, { recursive: true });
  const zip = join(project.paths.out, `${project.solution}.zip`);
  await pac('solution', 'pack', '--zipfile', zip, '--folder', solutionSrc(project), '--packagetype', 'Unmanaged');
  return zip;
}
