import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

// BOM UTF-8 en tête de fichier (PowerShell 5, Bloc-notes, export du maker) : retiré avant parse.
// Une seule implémentation pour tous les lecteurs (JSON des .msapr, YAML, CSV, pp.config.json).
export const stripBom = (text) => (text?.charCodeAt(0) === 0xfeff ? text.slice(1) : text);

// Lecture d'un fichier YAML en objet ({} si vide). Primitive partagée par les readSpecs et les lecteurs de specs.
export const readYaml = (file) => parse(readFileSync(file, 'utf8')) ?? {};

// Dossiers jamais parcourus : dépendances, builds, l'outil lui-même quand il est en sous-module,
// apps de test des validateurs (erreurs volontaires), sources externes non versionnées
const SKIP = new Set(['node_modules', '.git', '.pp', 'out', 'bin', 'obj', 'fixtures', '_upstream']);

// Tous les fichiers sous les chemins donnés (fichiers ou dossiers), chemins absolus.
// Les chemins explicites doivent exister (statSync lève sinon) ; en revanche, ce qui est rencontré
// pendant le parcours est toléré : un lien symbolique cassé, un dossier sans droit de lecture ou une
// entrée disparue ne doivent pas faire tomber tout le walk (donc pp validate, pack, push…).
export function walk(...paths) {
  return paths.flatMap((path) => {
    if (statSync(path).isFile()) return [path];
    return readDir(path);
  });
}

// Parcours d'un dossier d'après les dirents (pas de stat par fichier) ; les liens symboliques ne sont
// pas suivis (cassés ou boucles), les dossiers illisibles sont ignorés
function readDir(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  return entries.flatMap((e) => {
    if (e.isSymbolicLink()) return [];
    const full = join(dir, e.name);
    if (e.isFile()) return [full];
    if (e.isDirectory()) return SKIP.has(e.name) ? [] : readDir(full);
    return [];
  });
}
