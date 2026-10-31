import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { cp } from 'node:fs/promises';
import { styleText } from 'node:util';
import { basename, dirname, join } from 'node:path';
import { walk } from './fs.mjs';
import { pac } from './pac.mjs';

// Racine SolutionPackager = dossier parent de Other/Solution.xml
export function solutionSrc(project) {
  const xml = existsSync(project.paths.solution) &&
    walk(project.paths.solution).find((f) => basename(f) === 'Solution.xml' && basename(dirname(f)) === 'Other');
  if (!xml) throw new Error(`Solution '${project.solution}' introuvable en local : lance d'abord 'pull'.`);
  return dirname(dirname(xml));
}

export async function pullSolution(project) {
  const { paths, solution, envUrl } = project;
  if (existsSync(paths.solution) && !isHealthy(project)) {
    console.log(styleText('yellow', `Solution locale '${solution}' incomplète (Other/Solution.xml absent) : suppression et clone.`));
    rmSync(paths.solution, { recursive: true, force: true });
  }
  if (!existsSync(paths.solution)) {
    await pac('solution', 'clone', '--name', solution, '--outputDirectory', paths.solutions, '--environment', envUrl, '--packagetype', 'Both');
    return;
  }
  // sync vide le dossier avant d'extraire : on garde une copie pour revenir en arrière s'il plante
  const backup = join(paths.out, `${solution}.sync-backup`);
  rmSync(backup, { recursive: true, force: true });
  await cp(paths.solution, backup, { recursive: true });
  try {
    await pac('solution', 'sync', '--solution-folder', paths.solution, '--environment', envUrl, '--packagetype', 'Both');
  } catch (e) {
    rmSync(paths.solution, { recursive: true, force: true });
    await cp(backup, paths.solution, { recursive: true });
    console.log(styleText('yellow', `Solution locale '${solution}' restaurée telle qu'avant le sync.`));
    throw e;
  } finally {
    rmSync(backup, { recursive: true, force: true });
  }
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
