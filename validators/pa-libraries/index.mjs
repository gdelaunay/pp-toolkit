// Composants de bibliothèque des canvas apps : la copie gardée dans le .msapr de l'app doit être la définition publiée
// de la bibliothèque (.msapr de libraries/<Lib>/), sinon `pp apps sync`. Bibliothèques hors du projet : ignorées.
import { dirname } from 'node:path';
import { outdated } from '../../core/canvas-libraries.mjs';

export default {
  id: 'pa-libraries',
  description: 'Composants de bibliothèque des canvas apps : copie de l\'app à jour avec la bibliothèque publiée',
  match: (file) => /[\\/]apps[\\/][^\\/]+[\\/][^\\/]+\.msapr$/.test(file),
  run: (files, { project }) => files.flatMap((msapr) => outdated(project, dirname(msapr)).map(({ library, name }) => ({
    file: msapr, line: 1, severity: 'error', rule: 'outdated',
    message: name
      ? `${name} : copie de l'app différente de la version publiée de ${library} (\`pp apps sync\`)`
      : `${library} : composant importé retiré de la bibliothèque (le retirer de l'app dans Studio)`,
  }))),
};
