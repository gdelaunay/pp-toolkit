// Test hors ligne de core/fs.mjs : walk tolère liens cassés / dossiers illisibles, ne suit pas les
// liens symboliques, ignore les dossiers SKIP, et utilise les dirents (pas de stat par fichier).
// node scripts/walk-test.mjs
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import { walk } from '../core/fs.mjs';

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

const tmp = mkdtempSync(join(tmpdir(), 'pp-walk-'));
const rel = (files) => files.map((f) => relative(tmp, f).replace(/\\/g, '/')).sort();
const put = (p, content = 'x') => {
  mkdirSync(join(tmp, p, '..'), { recursive: true });
  writeFileSync(join(tmp, p), content);
};

// Arborescence nominale + dossiers à ignorer
put('a.yaml');
put('src/b.yaml');
put('src/deep/c.yaml');
put('node_modules/dep/d.yaml');
put('_upstream/ext/e.yaml');
put('fixtures/f.yaml');
put('out/g.yaml');

// Liens symboliques : création possible sans privilège selon la plateforme, sinon checks ignorés
let symlinks = true;
try {
  symlinkSync(join(tmp, 'inexistant'), join(tmp, 'casse'));            // lien cassé
  symlinkSync(join(tmp, 'src'), join(tmp, 'boucle'), 'dir');           // lien vers un dossier (boucle potentielle)
  symlinkSync(join(tmp, 'a.yaml'), join(tmp, 'alias.yaml'));           // lien vers un fichier
} catch {
  symlinks = false;
}

check('parcours nominal : tous les fichiers, chemins relatifs stables', () => {
  deepStrictEqual(rel(walk(tmp)), ['a.yaml', 'src/b.yaml', 'src/deep/c.yaml']);
});

check('dossiers SKIP ignorés (node_modules, _upstream, fixtures, out)', () => {
  const files = rel(walk(tmp));
  for (const bad of ['node_modules', '_upstream', 'fixtures', 'out']) {
    if (files.some((f) => f.startsWith(bad + '/'))) throw new Error(`${bad} parcouru`);
  }
});

check('chemin explicite vers un fichier', () => {
  deepStrictEqual(walk(join(tmp, 'a.yaml')), [join(tmp, 'a.yaml')]);
});

check('chemin explicite absent : erreur levée (comportement inchangé)', () => {
  let threw = false;
  try { walk(join(tmp, 'absent')); } catch { threw = true; }
  if (!threw) throw new Error('walk aurait dû lever sur un chemin explicite absent');
});

if (symlinks) {
  check('lien symbolique cassé : ignoré, pas de plantage', () => {
    const files = rel(walk(tmp));
    if (files.includes('casse')) throw new Error('lien cassé inclus');
    deepStrictEqual(files, ['a.yaml', 'src/b.yaml', 'src/deep/c.yaml']);
  });
  check('liens vers dossier / fichier : non suivis (pas de boucle, pas de doublon)', () => {
    const files = rel(walk(tmp));
    if (files.includes('alias.yaml')) throw new Error('lien fichier suivi');
    if (files.some((f) => f.startsWith('boucle/'))) throw new Error('lien dossier suivi');
  });
} else {
  console.log('ignoré liens symboliques (création sans privilège impossible sur cette plateforme)');
}

rmSync(tmp, { recursive: true, force: true });
console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
