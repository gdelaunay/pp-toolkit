// Réglages des canvas apps (msapp/Properties.json du .msapr) : avec apps/<App>/settings.yaml, chaque réglage déclaré doit
// avoir sa valeur dans le .msapr (sinon `pp apps sync`, ou Studio l'a changé : à reporter dans settings.yaml).
// Sans fichier : disposition fixe alors que l'app a des conteneurs AutoLayout (mis à l'échelle au lieu de s'adapter).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { autoLayoutFiles, declaredSettings, readProperties, settingsDiff, SETTINGS } from '../../core/canvas-settings.mjs';

// Ligne du réglage dans settings.yaml (1 si introuvable)
function lineOf(file, name) {
  const index = readFileSync(file, 'utf8').split(/\r?\n/).findIndex((l) => new RegExp(`^\\s+${name}\\s*:`).test(l));
  return index + 1 || 1;
}

function diagnostics(msapr) {
  const dir = dirname(msapr);
  const file = join(dir, SETTINGS);
  let declared;
  try {
    declared = declaredSettings(dir);
  } catch (e) {
    return [{ file, line: 1, severity: 'error', rule: 'declaration', message: e.message }];
  }
  const properties = readProperties(msapr);
  const result = (declared ? settingsDiff(properties, declared) : []).map(({ section, name, from, to }) => ({
    file, line: lineOf(file, name), severity: 'error', rule: 'sync',
    message: `${section}.${name} : ${JSON.stringify(to)} déclaré, ${JSON.stringify(from)} dans le .msapr (\`pp apps sync\`, ou reporter dans ${SETTINGS} la valeur choisie dans Studio)`,
  }));
  const containers = properties.DocumentLayoutScaleToFit ? autoLayoutFiles(dir) : [];
  if (containers.length) {
    result.push({
      file: declared ? file : msapr, line: declared ? lineOf(file, 'Layout') : 1, severity: 'warning', rule: 'layout',
      message: `disposition fixe (Display.Layout: Fixed) avec des conteneurs AutoLayout (${containers.join(', ')}) : l'app est mise à l'échelle au lieu de s'adapter à l'écran (Display.Layout: Responsive)`,
    });
  }
  return result;
}

export default {
  id: 'pa-settings',
  description: 'Réglages des canvas apps : settings.yaml appliqué au .msapr, disposition cohérente avec les conteneurs',
  match: (file) => /[\\/]apps[\\/][^\\/]+[\\/][^\\/]+\.msapr$/.test(file),
  run: (files) => files.flatMap(diagnostics),
};
