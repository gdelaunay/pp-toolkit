// Chaîne commune à pack, push et check : validation, transformations des composants, pack de la solution
import { existsSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { components } from '../components/index.mjs';
import { packSolution } from '../core/solution.mjs';
import { validate } from '../validators/index.mjs';

// Avec --file, on ne vérifie et ne repacke que le composant qui contient ce fichier
export function scopeOf(project, file) {
  if (!file) return undefined;
  const full = existsSync(file) ? realpathSync.native(file) : resolve(file);
  const source = components.map((c) => c.sourceOf?.(project, full)).find(Boolean);
  if (!source) throw new Error(`Le fichier '${file}' n'appartient à aucun composant connu.`);
  return [source];
}

export async function build(project, { file } = {}) {
  const scope = scopeOf(project, file);
  if (await validate(project, scope)) throw new Error('Validation en échec : corrige les erreurs ci-dessus avant de packer.');
  for (const component of components) await component.beforePack?.(project, scope);
  return packSolution(project);
}
