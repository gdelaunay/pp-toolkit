// Test hors ligne des fichiers écrits par pp init dans un dossier déjà occupé : .gitignore complété sans être
// écrasé, .zed/ non réécrit sans confirmation.
// node scripts/init-test.mjs
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deepStrictEqual, ok, rejects } from 'node:assert';
import { writeGitignore, writeZed } from '../cli/commands/init.mjs';
import { closePrompt } from '../core/prompt.mjs';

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

const tmp = mkdtempSync(join(tmpdir(), 'pp-init-'));
const toolRoot = join(import.meta.dirname, '..');
const template = readFileSync(join(toolRoot, 'templates', 'project', 'gitignore'), 'utf8');
const read = (root, file) => readFileSync(join(root, file), 'utf8');

await check('.gitignore absent : celui du modèle', () => {
  const root = mkdtempSync(join(tmp, 'vide-'));
  writeGitignore(root);
  deepStrictEqual(read(root, '.gitignore'), template);
});

await check('.gitignore existant : entrées gardées, celles du modèle ajoutées une seule fois', () => {
  const root = mkdtempSync(join(tmp, 'occupe-'));
  writeFileSync(join(root, '.gitignore'), 'node_modules/\nsecrets.txt\nout/');
  writeGitignore(root);
  const lines = read(root, '.gitignore').split('\n');
  deepStrictEqual(lines.slice(0, 3), ['node_modules/', 'secrets.txt', 'out/']);
  for (const entry of ['pp.local.json', '*.zip', '.env']) ok(lines.includes(entry), `${entry} absent`);
  deepStrictEqual(lines.filter((l) => l === 'out/').length, 1);
  const once = read(root, '.gitignore');
  writeGitignore(root);
  deepStrictEqual(read(root, '.gitignore'), once);
});

await check('.zed/ absent : fichiers du toolkit, schémas en chemins absolus', async () => {
  const root = mkdtempSync(join(tmp, 'zed-'));
  await writeZed(root);
  deepStrictEqual(readdirSync(join(root, '.zed')).sort(), readdirSync(join(toolRoot, '.zed')).filter((f) => !f.includes('.en.')).sort());
  ok(!read(root, '.zed/settings.json').includes('./reference/schemas/'), 'chemin relatif resté');
  // Déjà à jour : réécrit sans question
  await writeZed(root);
});

await check('.zed/ modifié : pas réécrit sans réponse', async () => {
  const root = mkdtempSync(join(tmp, 'zed-'));
  mkdirSync(join(root, '.zed'));
  writeFileSync(join(root, '.zed', 'settings.json'), '{ "perso": true }');
  // Entrée standard fermée : la question reste sans réponse
  await rejects(writeZed(root), /Saisie interrompue/);
  deepStrictEqual(read(root, '.zed/settings.json'), '{ "perso": true }');
});

closePrompt();
rmSync(tmp, { recursive: true, force: true });
if (failures) process.exit(1);
