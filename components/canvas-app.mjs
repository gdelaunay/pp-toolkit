// Canvas apps : binaire .msapp dans la solution  <->  sources .pa.yaml dans apps/<App>/
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, sep } from 'node:path';
import { styleText } from 'node:util';
import { DECLARATION } from '../core/canvas-datasources.mjs';
import { SETTINGS } from '../core/canvas-settings.mjs';
import { walk } from '../core/fs.mjs';
import { pac } from '../core/pac.mjs';
import { solutionSrc } from '../core/solution.mjs';

const msapps = (project) => walk(solutionSrc(project)).filter((f) => f.endsWith('.msapp'));
const appName = (msapp) => basename(msapp, '.msapp').replace(/_DocumentUri$/, '');

function appDirs(project) {
  if (!existsSync(project.paths.apps)) return [];
  return readdirSync(project.paths.apps, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => join(project.paths.apps, e.name));
}

export default {
  id: 'canvas-app',

  // Dossier source qui contient ce fichier, ou null s'il n'appartient à aucune canvas app
  sourceOf(project, file) {
    return appDirs(project).find((dir) => file.startsWith(dir + sep)) ?? null;
  },

  async afterPull(project) {
    for (const msapp of msapps(project)) {
      const dest = join(project.paths.apps, appName(msapp));
      // L'unpack vide le dossier : les fichiers du toolkit (sources de données, réglages) sont remis ensuite
      const kept = [DECLARATION, SETTINGS].map((f) => join(dest, f)).filter((f) => existsSync(f)).map((f) => [f, readFileSync(f)]);
      await pac('canvas', 'unpack', '--msapp', msapp, '--sources', dest, '--layout', 'SourceCode', '--overwrite');
      for (const [f, content] of kept) writeFileSync(f, content);
    }
  },

  // only : dossiers sources à repacker (undefined = toutes les apps)
  async beforePack(project, only) {
    const all = msapps(project);
    for (const dir of only ?? appDirs(project)) {
      if (!appDirs(project).includes(dir)) continue;
      const msapp = all.find((m) => appName(m) === basename(dir));
      if (!msapp) {
        console.warn(styleText('yellow', `Pas de .msapp correspondant à apps/${basename(dir)} dans la solution, ignorée.`));
        continue;
      }
      await pac('canvas', 'pack', '--sources', dir, '--msapp', msapp, '--layout', 'SourceCode', '--overwrite');
    }
  },
};
