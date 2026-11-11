// Formules des sources canvas (*.pa.yaml), typées par le moteur Power Fx open source (engine/fx, .NET) :
// noms (contrôles, variables, sources, colonnes), types attendus par les propriétés, fonctions de comportement
// hors propriétés d'action, arguments. L'app entière est chargée (symboles de tous les écrans) ; seuls les fichiers
// demandés sont signalés. Ce qui n'est pas modélisé (composants, champs non typés) n'est pas signalé.
// Connecteurs d'action : opérations typées d'après leur WADL ; réponses simulées (tests/connectors/*.yaml) vérifiées.
import { checkApp } from '../../engine/fx/index.mjs';
import { AppModel } from './model.mjs';

// Dossier de l'app : apps/<App>/ ou libraries/<Lib>/
function appDirOf(file) {
  const m = file.match(/^(.*[\\/](?:apps|libraries)[\\/][^\\/]+)[\\/]/);
  return m?.[1] ?? null;
}

export default {
  id: 'pa-formulas',
  description: 'Formules Power Fx des canvas apps : noms, colonnes et types (moteur open source Microsoft) ; réponses simulées des connecteurs',
  match: (file) => appDirOf(file) !== null
    && ((file.endsWith('.pa.yaml') && !file.endsWith('_EditorState.pa.yaml')) || /[\\/]tests[\\/](?:connectors[\\/])?[^\\/]+\.ya?ml$/.test(file)),
  run(files) {
    const byApp = Map.groupBy(files, appDirOf);
    const diagnostics = [];
    for (const [appDir, targets] of byApp) {
      const wanted = new Set(targets);
      let model;
      try {
        model = AppModel.load(appDir);
      } catch (e) {
        diagnostics.push({ file: targets[0], line: 1, severity: 'error', rule: 'model', message: `app non analysée : ${e.message}` });
        continue;
      }
      let results;
      try {
        results = checkApp(model.toJSON());
      } catch (e) {
        // Pas de SDK .NET, moteur en échec : formules non vérifiées, erreur bloquante ; les autres validateurs continuent
        diagnostics.push({ file: targets[0], line: 1, severity: 'error', rule: 'engine', message: e.message });
        // Moteur inutilisable : la même erreur serait répétée pour chaque app, les autres ne sont pas analysées
        if (e.fatal) break;
        continue;
      }
      for (const d of results) {
        // Erreur d'un fichier de tests/connectors (chemin relatif à l'app)
        if (d.file) {
          const file = targets.find((f) => f.replace(/\\/g, '/').endsWith(`/${d.file}`));
          if (file) diagnostics.push({ file, line: d.line, severity: 'error', rule: d.code, message: d.message });
          continue;
        }
        const rule = model.rules.get(d.rule);
        if (!rule || !wanted.has(rule.file)) continue;
        const { file, line, col } = model.position(d.rule, d.start);
        diagnostics.push({
          file, line, col, severity: d.severity === 'warning' ? 'warning' : 'error', rule: d.code,
          message: `${rule.owner}.${rule.property} : ${d.message}`,
        });
      }
    }
    return diagnostics;
  },
};
