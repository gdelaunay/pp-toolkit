import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Dossiers jamais parcourus : dépendances, builds, l'outil lui-même quand il est en sous-module,
// apps de test des validateurs (erreurs volontaires)
const SKIP = new Set(['node_modules', '.git', '.pp', 'out', 'bin', 'obj', 'fixtures']);

// Tous les fichiers sous les chemins donnés (fichiers ou dossiers), chemins absolus
export function walk(...paths) {
  return paths.flatMap((path) => {
    if (statSync(path).isFile()) return [path];
    return readdirSync(path, { withFileTypes: true })
      .filter((e) => !(e.isDirectory() && SKIP.has(e.name)))
      .flatMap((e) => walk(join(path, e.name)));
  });
}
