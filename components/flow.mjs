// Flows cloud : pas de transformation au pull ni au pack, seulement le périmètre de --file (définition du flow)
import { existsSync } from 'node:fs';
import { sep } from 'node:path';
import { workflowsDir } from '../core/flows.mjs';

export default {
  sourceOf(project, file) {
    let dir;
    try {
      dir = workflowsDir(project);
    } catch {
      return null; // pas de solution locale
    }
    if (!file.toLowerCase().startsWith(dir.toLowerCase() + sep)) return null;
    // Le .data.xml désigne la définition qui va avec
    const json = file.replace(/\.data\.xml$/i, '');
    return /\.json$/i.test(json) && existsSync(json) ? json : null;
  },
};
