// Canvas apps : binaire .msapp dans la solution  <->  sources .pa.yaml dans apps/<App>/ (bibliothèques de composants : libraries/<Lib>/)
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, sep } from 'node:path';
import { styleText } from 'node:util';
import { DECLARATION } from '../core/canvas-datasources.mjs';
import { SETTINGS } from '../core/canvas-settings.mjs';
import { isLibrary, libraryDirs } from '../core/canvas-libraries.mjs';
import { TESTS_DIR } from '../core/canvas-tests.mjs';
import { walk } from '../core/fs.mjs';
import { pac } from '../core/pac.mjs';
import { solutionSrc } from '../core/solution.mjs';

const msapps = (project) => walk(solutionSrc(project)).filter((f) => f.endsWith('.msapp'));
const appName = (msapp) => basename(msapp, '.msapp').replace(/_DocumentUri$/, '');

function appDirs(project) {
  const apps = existsSync(project.paths.apps)
    ? readdirSync(project.paths.apps, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(project.paths.apps, e.name))
    : [];
  return [...apps, ...libraryDirs(project)];
}

// Dossier source d'un .msapp : libraries/ pour une bibliothèque (CanvasAppType 1 dans le meta.xml), apps/ sinon
function sourceDir(project, msapp) {
  const meta = join(dirname(msapp), `${appName(msapp)}.meta.xml`);
  const library = existsSync(meta) && isLibrary(readFileSync(meta, 'utf8'));
  return join(library ? project.paths.libraries : project.paths.apps, appName(msapp));
}

export default {
  id: 'canvas-app',

  // Dossier source qui contient ce fichier, ou null s'il n'appartient à aucune canvas app
  sourceOf(project, file) {
    return appDirs(project).find((dir) => file.startsWith(dir + sep)) ?? null;
  },

  async afterPull(project) {
    for (const msapp of msapps(project)) {
      const dest = sourceDir(project, msapp);
      // L'unpack vide le dossier : les fichiers du toolkit (sources de données, réglages, tests) sont remis ensuite
      const kept = [DECLARATION, SETTINGS].map((f) => join(dest, f)).filter((f) => existsSync(f)).map((f) => [f, readFileSync(f)]);
      const tests = join(dest, TESTS_DIR);
      const keptTests = existsSync(tests)
        ? readdirSync(tests, { recursive: true }).map(String).filter((f) => f.endsWith('.yaml')).map((f) => [join(tests, f), readFileSync(join(tests, f))])
        : [];
      await pac('canvas', 'unpack', '--msapp', msapp, '--sources', dest, '--layout', 'SourceCode', '--overwrite');
      for (const [f, content] of kept) writeFileSync(f, content);
      for (const [f, content] of keptTests) {
        mkdirSync(dirname(f), { recursive: true });
        writeFileSync(f, content);
      }
    }
  },

  // only : dossiers sources à repacker (undefined = toutes les apps)
  async beforePack(project, only) {
    const all = msapps(project);
    const dirs = appDirs(project);
    for (const dir of only ?? dirs) {
      if (!dirs.includes(dir)) continue;
      const msapp = all.find((m) => appName(m) === basename(dir));
      if (!msapp) {
        console.warn(styleText('yellow', `Pas de .msapp correspondant à ${basename(dirname(dir))}/${basename(dir)} dans la solution, ignorée.`));
        continue;
      }
      await pac('canvas', 'pack', '--sources', dir, '--msapp', msapp, '--layout', 'SourceCode', '--overwrite');
    }
  },
};
