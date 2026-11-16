// Test hors ligne de pp pull, avec un faux pac (scripts/fake-cli.mjs) : fichiers du toolkit gardés par l'unpack
// des canvas apps, solution restaurée après un sync en échec ou interrompu, confirmation si travail non committé.
// node scripts/pull-test.mjs
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { deepStrictEqual, ok, rejects } from 'node:assert';
import { installFakeCli } from './fake-cli.mjs';
import pull from '../cli/commands/pull.mjs';
import canvasApp from '../components/canvas-app.mjs';
import { loadProject } from '../core/project.mjs';
import { pullSolution } from '../core/solution.mjs';

let failures = 0;
const check = async (label, fn) => {
  try {
    await fn();
    console.log(`ok    ${label}`);
  } catch (e) {
    failures++;
    console.log(`ÉCHEC ${label} : ${e.message}`);
  }
};

const tmp = mkdtempSync(join(tmpdir(), 'pp-pull-'));
installFakeCli(tmp, ['pac']);

const write = (file, content = 'x') => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
};

// Projet minimal : une solution saine et une canvas app
function newProject() {
  const root = mkdtempSync(join(tmp, 'projet-'));
  write(join(root, 'pp.config.json'), JSON.stringify({ solution: 'Sol', environments: { dev: 'https://org.crm4.dynamics.com/' } }));
  write(join(root, 'solutions', 'Sol', 'src', 'Other', 'Solution.xml'), '<ImportExportXml/>');
  write(join(root, 'solutions', 'Sol', 'src', 'CanvasApps', 'new_app_1_DocumentUri.msapp'));
  return loadProject({ root });
}

await check('afterPull : datasources.yaml, settings.yaml et tout tests/ gardés, le reste remplacé', async () => {
  const project = newProject();
  const app = join(project.paths.apps, 'new_app_1');
  const kept = ['datasources.yaml', 'settings.yaml', 'tests/suite.yaml', 'tests/autre.yml', 'tests/data/clients.csv', 'tests/data/sous/notes.txt'];
  for (const f of kept) write(join(app, f), f);
  write(join(app, 'Src', 'Ancien.pa.yaml'));
  await canvasApp.afterPull(project);
  for (const f of kept) deepStrictEqual(readFileSync(join(app, f), 'utf8'), f, f);
  ok(existsSync(join(app, 'Src', 'App.pa.yaml')), 'sources extraites absentes');
  ok(!existsSync(join(app, 'Src', 'Ancien.pa.yaml')), 'ancienne source encore là');
});

await check('pullSolution : sync en échec, solution restaurée et copie de secours retirée', async () => {
  const project = newProject();
  process.env.FAKE_PAC_FAIL = 'sync';
  await rejects(pullSolution(project), /pac a échoué/);
  delete process.env.FAKE_PAC_FAIL;
  ok(existsSync(join(project.paths.solution, 'src', 'Other', 'Solution.xml')), 'solution non restaurée');
  ok(!existsSync(join(project.paths.out, 'Sol.sync-backup')), 'copie de secours encore là');
});

await check('pullSolution : copie de secours d\'un pull interrompu restaurée avant le sync', async () => {
  const project = newProject();
  const backup = join(project.paths.out, 'Sol.sync-backup');
  write(join(backup, 'src', 'Other', 'Solution.xml'), 'sain');
  write(join(project.paths.solution, 'src', 'Other', 'Solution.xml'), 'tronqué');
  write(join(project.paths.solution, 'reste-du-sync.txt'));
  await pullSolution(project);
  deepStrictEqual(readFileSync(join(project.paths.solution, 'src', 'Other', 'Solution.xml'), 'utf8'), 'sain');
  ok(!existsSync(join(project.paths.solution, 'reste-du-sync.txt')), 'dossier interrompu gardé');
  ok(existsSync(join(project.paths.solution, 'synced.txt')), 'sync non relancé');
  ok(!existsSync(backup), 'copie de secours encore là');
});

await check('pull : travail non committé, refus hors terminal sans --yes, accepté avec', async () => {
  const project = newProject();
  const git = (...args) => spawnSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@test', ...args], { cwd: project.root, encoding: 'utf8' });
  if (git('init').status !== 0) return console.log('      (git absent : non joué)');
  git('add', '.');
  git('commit', '-m', 'initial');
  // Dépôt propre : pas de question
  await pull(project);
  ok(existsSync(join(project.paths.solution, 'synced.txt')), 'pull non joué sur un dépôt propre');
  await rejects(pull(project), /Confirmation impossible hors terminal/);
  await pull(project, { yes: true });
});

rmSync(tmp, { recursive: true, force: true });
if (failures) process.exit(1);
