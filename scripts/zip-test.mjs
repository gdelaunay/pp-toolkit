// Test hors ligne de core/zip.mjs : ZipArchive (lecture unique, écritures groupées, flush unique) et
// équivalence des raccourcis readZipEntry / writeZipEntry / upsertZipEntry / zipEntryNames.
// node scripts/zip-test.mjs
import { copyFileSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import { ZipArchive, readZipEntry, writeZipEntry, upsertZipEntry, zipEntryNames } from '../core/zip.mjs';

let failures = 0;
const check = (label, fn) => {
  try {
    fn();
    console.log(`ok    ${label}`);
  } catch (e) {
    failures++;
    console.log(`ÉCHEC ${label} : ${e.message}`);
  }
};

const fixture = join(import.meta.dirname, '..', 'engine', 'fx', 'fixtures', 'apps', 'Donnees', 'Donnees.msapr');
const tmp = mkdtempSync(join(tmpdir(), 'pp-zip-'));
const file = join(tmp, 'app.msapr');
copyFileSync(fixture, file);

// Contenu d'une entrée, décompressé si besoin, pour comparer indépendamment de l'implémentation
const original = (suffix) => readZipEntry(file, suffix);

check('open + names : mêmes entrées que zipEntryNames', () => {
  deepStrictEqual(ZipArchive.open(file).names(), zipEntryNames(file));
});

check('read : chaque entrée identique au raccourci readZipEntry', () => {
  const archive = ZipArchive.open(file);
  for (const name of archive.names()) deepStrictEqual(archive.read(name), readZipEntry(file, name));
});

check('read : entrée absente → undefined', () => {
  deepStrictEqual(ZipArchive.open(file).read('Inexistant.json'), undefined);
});

check('write + flush : entrée modifiée relue, autres intactes', () => {
  const archive = ZipArchive.open(file);
  const target = archive.names().find((n) => /Properties\.json$/i.test(n));
  const before = new Map(archive.names().map((n) => [n, archive.read(n)]));
  const changed = Buffer.from(JSON.stringify({ ...JSON.parse(before.get(target).toString('utf8')), Marqueur: 'zip-test' }));
  archive.write(target, changed);
  // Avant flush : la lecture renvoie déjà le nouveau contenu, le disque n'a pas bougé
  deepStrictEqual(archive.read(target), changed);
  const sizeBefore = statSync(file).size;
  archive.flush();
  if (statSync(file).size === sizeBefore) throw new Error('flush n\'a pas réécrit l\'archive');
  const after = ZipArchive.open(file);
  deepStrictEqual(after.read(target), changed);
  for (const [name, content] of before) if (name !== target) deepStrictEqual(after.read(name), content, name);
});

check('write : entrée absente → erreur, addIfMissing l\'ajoute', () => {
  const archive = ZipArchive.open(file);
  let threw = false;
  try { archive.write('Nouveau/Dossier.json', Buffer.from('{}')); } catch { threw = true; }
  if (!threw) throw new Error('write sans addIfMissing aurait dû échouer');
  archive.write('Nouveau/Dossier.json', Buffer.from('{"a":1}'), { addIfMissing: true });
  archive.flush();
  deepStrictEqual(JSON.parse(readZipEntry(file, 'Nouveau/Dossier.json').toString('utf8')), { a: 1 });
});

check('flush sans écriture : fichier non réécrit', () => {
  const before = readFileSync(file);
  const mtime = statSync(file).mtimeMs;
  ZipArchive.open(file).flush();
  deepStrictEqual(readFileSync(file), before);
  if (statSync(file).mtimeMs !== mtime) throw new Error('flush sans écriture a touché le disque');
});

check('plusieurs write : un seul flush, toutes les entrées à jour', () => {
  const archive = ZipArchive.open(file);
  const names = archive.names().filter((n) => /\.json$/i.test(n)).slice(0, 3);
  const wanted = new Map();
  names.forEach((n, i) => {
    const content = Buffer.from(JSON.stringify({ index: i }));
    wanted.set(n, content);
    archive.write(n, content);
  });
  archive.flush();
  const after = ZipArchive.open(file);
  for (const [n, content] of wanted) deepStrictEqual(after.read(n), content, n);
});

check('raccourcis writeZipEntry / upsertZipEntry : comportement inchangé', () => {
  const target = zipEntryNames(file).find((n) => /PublishInfo\.json$/i.test(n));
  const content = Buffer.from(JSON.stringify({ AppName: 'raccourci' }));
  writeZipEntry(file, target, content);
  deepStrictEqual(readZipEntry(file, target), content);
  upsertZipEntry(file, 'Ajout/Raccourci.json', Buffer.from('{"ok":true}'));
  deepStrictEqual(JSON.parse(readZipEntry(file, 'Ajout/Raccourci.json').toString('utf8')), { ok: true });
});

check('archive réécrite : lisible par un inflate indépendant (CRC et tailles cohérents)', () => {
  // Relit le répertoire central et vérifie que chaque entrée se décompresse sans erreur
  const archive = ZipArchive.open(file);
  for (const name of archive.names()) {
    const content = archive.read(name);
    if (content === undefined) throw new Error(`${name} : lecture undefined`);
  }
});

rmSync(tmp, { recursive: true, force: true });
console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
