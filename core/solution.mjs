import { existsSync, mkdirSync } from 'node:fs';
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
  if (existsSync(paths.solution)) {
    await pac('solution', 'sync', '--solution-folder', paths.solution, '--environment', envUrl, '--packagetype', 'Both');
  } else {
    await pac('solution', 'clone', '--name', solution, '--outputDirectory', paths.solutions, '--environment', envUrl, '--packagetype', 'Both');
  }
}

export async function packSolution(project) {
  mkdirSync(project.paths.out, { recursive: true });
  const zip = join(project.paths.out, `${project.solution}.zip`);
  await pac('solution', 'pack', '--zipfile', zip, '--folder', solutionSrc(project), '--packagetype', 'Unmanaged');
  return zip;
}
