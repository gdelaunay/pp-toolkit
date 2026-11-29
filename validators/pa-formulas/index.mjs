// Formules des sources canvas (*.pa.yaml), typées par le moteur Power Fx de Pp.Canvas (engine/fx, .NET) : noms
// (contrôles, variables, sources, colonnes), types attendus par les propriétés, fonctions de comportement hors
// propriétés d'action, arguments. L'app est chargée depuis son dossier par la lib (Src/*.pa.yaml, .msapr) ; l'app
// entière est analysée (symboles de tous les écrans), seuls les fichiers demandés sont signalés — la position de
// chaque formule vient du scan des sources (model.mjs), le moteur renvoie des offsets que l'hôte traduit.
// Connecteurs d'action : opérations typées d'après leur WADL ; réponses simulées (tests/connectors/*.yaml) vérifiées.
import { checkApps } from '../../engine/fx/index.mjs';
import { Rules } from './model.mjs';
import { tr } from '../../core/i18n.mjs';

// Dossier de l'app : apps/<App>/ ou libraries/<Lib>/
function appDirOf(file) {
  const m = file.match(/^(.*[\\/](?:apps|libraries)[\\/][^\\/]+)[\\/]/);
  return m?.[1] ?? null;
}

export default {
  id: 'pa-formulas',
  description: tr`Formules Power Fx des canvas apps : noms, colonnes et types (moteur open source Microsoft) ; réponses simulées des connecteurs`,
  match: (file) => appDirOf(file) !== null
    && ((file.endsWith('.pa.yaml') && !file.endsWith('_EditorState.pa.yaml')) || /[\\/]tests[\\/](?:connectors[\\/])?[^\\/]+\.ya?ml$/.test(file)),
  run(files) {
    const byApp = Map.groupBy(files, appDirOf);
    const diagnostics = [];
    // Modèles chargés d'abord (erreurs de chargement signalées par app), puis une seule invocation du moteur
    const loaded = [];
    for (const [appDir, targets] of byApp) {
      try {
        loaded.push({ targets, wanted: new Set(targets), appDir, rules: Rules.load(appDir) });
      } catch (e) {
        diagnostics.push({ file: targets[0], line: 1, severity: 'error', rule: 'model', message: tr`app non analysée : ${e.message}` });
      }
    }
    if (!loaded.length) return diagnostics;
    let results;
    try {
      results = checkApps(loaded.map((l) => ({ dir: l.appDir, rules: l.rules.toJSON(), powerFxV1: l.rules.powerFxV1 })));
    } catch (e) {
      // Moteur inutilisable (runtime .NET absent, compilation) : formules non vérifiées, une seule erreur ; les autres validateurs continuent
      diagnostics.push({ file: loaded[0].targets[0], line: 1, severity: 'error', rule: 'engine', message: e.message });
      return diagnostics;
    }
    loaded.forEach(({ targets, wanted, rules }, i) => {
      const res = results[i];
      // Cette app a fait échouer le moteur : signalée, les autres apps du lot sont quand même analysées
      if (res.error) {
        diagnostics.push({ file: targets[0], line: 1, severity: 'error', rule: 'engine', message: res.error });
        return;
      }
      for (const d of res.diagnostics) {
        const rule = rules.rules.get(d.rule);
        if (!rule || !wanted.has(rule.file)) continue;
        const { file, line, col } = rules.position(d.rule, d.start);
        diagnostics.push({
          file, line, col, severity: d.severity === 'warning' ? 'warning' : 'error', rule: d.code,
          message: `${rule.owner}.${rule.property} : ${d.message}`,
        });
      }
    });
    return diagnostics;
  },
};
