// Lanceur des validateurs : chaque sous-dossier validators/<id>/index.mjs exporte par défaut
//   { id, description, match(file) -> bool, run(files, ctx) -> Diagnostic[] }
// Diagnostic = { file, line, col?, severity: 'error' | 'warning', message, rule? }
// Sortie au format fichier:ligne:col: gravité: message [validateur/règle], cliquable dans Zed et lisible en CI.
import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { styleText } from 'node:util';
import { walk } from '../core/fs.mjs';
import { tr } from '../core/i18n.mjs';

async function loadValidators() {
  const dirs = readdirSync(import.meta.dirname, { withFileTypes: true }).filter((e) => e.isDirectory());
  return Promise.all(dirs.map(async (d) => (await import(pathToFileURL(join(import.meta.dirname, d.name, 'index.mjs')))).default));
}

function format(root, validator, d) {
  const pos = [relative(root, d.file), d.line ?? 1, d.col].filter((x) => x !== undefined).join(':');
  const rule = d.rule ? `${validator.id}/${d.rule}` : validator.id;
  const severity = d.severity === 'warning' ? styleText('yellow', 'warning') : styleText('red', 'error');
  return `${pos}: ${severity}: ${d.message} [${rule}]`;
}

// scope : fichiers ou dossiers à vérifier (défaut : tout le projet). Renvoie le nombre d'erreurs.
export async function validate(project, scope = [project.root]) {
  const files = walk(...scope);
  let errors = 0;
  let warnings = 0;

  for (const validator of await loadValidators()) {
    const targets = files.filter((f) => validator.match(f));
    if (!targets.length) continue;
    const diagnostics = await validator.run(targets, { project });
    for (const d of diagnostics) {
      console.error(format(project.root, validator, d));
      if (d.severity === 'warning') warnings++;
      else errors++;
    }
    console.log(styleText('gray', tr`${validator.id} : ${targets.length} fichier(s), ${diagnostics.length} problème(s)`));
  }

  console.log(tr`${errors} erreur(s), ${warnings} avertissement(s).`);
  return errors;
}
