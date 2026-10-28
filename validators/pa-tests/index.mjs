// Tests Test Studio des canvas apps (apps/<App>/tests/*.yaml, écrits dans msapp/AppTests/*.json du .msapr ; format relevé
// sur une app créée dans Studio : reference/apptests/studio-sample.json) : syntaxe et schéma du YAML, unicité des noms
// et des GUID, et contenu du .msapr identique au YAML (sinon `pp apps sync`, ou tests modifiés dans Studio :
// `pp apps tests pull`). Les formules des étapes ne sont pas encore typées (Assert, SetProperty, Trace… absents de engine/fx/).
import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import { parse } from 'yaml';
import { msaprOf } from '../../core/canvas-datasources.mjs';
import {
  appNamespace, caseId, declaredAppTests, declaredTests, normalizeSuite, planTests, suiteId, TESTS_DIR,
} from '../../core/canvas-tests.mjs';
import { checkYaml } from '../../core/yaml-schema.mjs';

const schemaPath = join(import.meta.dirname, '../../reference/schemas/app-tests.schema.yaml');

let compiled;
function schemaValidator() {
  compiled ??= new Ajv2020({ allErrors: true, strict: false }).compile(parse(readFileSync(schemaPath, 'utf8')));
  return compiled;
}

const APP_FILE = '_app.yaml';

// Dossier de l'app : apps/<App> (depuis un .msapr ou un YAML de tests/)
function appDirOf(file) {
  const m = file.replace(/\\/g, '/').match(/^(.*\/apps\/[^/]+)\//);
  return m?.[1];
}

// Ligne d'une valeur dans un fichier YAML (1 si introuvable)
function lineOfValue(file, value) {
  const index = readFileSync(file, 'utf8').split(/\r?\n/).findIndex((l) => l.includes(String(value)));
  return index + 1 || 1;
}

function diagnostics(dir) {
  const result = [];
  const testsDir = join(dir, TESTS_DIR);
  const appFile = join(testsDir, APP_FILE);

  let declared;
  let appProps;
  try {
    declared = declaredTests(dir) ?? [];
    appProps = declaredAppTests(dir);
  } catch (e) {
    // Erreur de forme : le fichier en cause est nommé dans le message
    const name = e.message.split(' : ')[0];
    const file = existsSync(join(testsDir, name)) ? join(testsDir, name) : appFile;
    return [{ file, line: 1, severity: 'error', rule: 'declaration', message: e.message }];
  }

  // Schéma des fichiers de suite, avec diagnostics positionnés
  const suites = [];
  for (const { file, suite } of declared) {
    const { diagnostics: schema, data } = checkYaml(file, schemaValidator());
    result.push(...schema);
    if (data) suites.push({ file, suite: normalizeSuite(data) });
  }

  // Unicité : noms de suites et de cas (affichage Studio), GUID (play links)
  let msapr;
  try {
    msapr = msaprOf(dir);
  } catch {
    msapr = undefined; // pas de .msapr : unicité vérifiée, comparaison impossible (pp pull)
  }
  const ns = msapr ? appNamespace(msapr) : basename(dir);
  const seenSuites = new Map();
  const seenIds = new Map();
  for (const { file, suite } of suites) {
    const dup = (map, key, message) => {
      if (map.has(key)) result.push({ file, line: lineOfValue(file, key), severity: 'error', rule: 'duplicate', message: message(map.get(key)) });
      else map.set(key, file);
    };
    dup(seenSuites, suite.Suite, (other) => `Suite « ${suite.Suite} » déjà définie dans ${basename(other)}`);
    dup(seenIds, suiteId(ns, suite), (other) => `GUID de suite déjà utilisé par ${basename(other)}`);
    const seenCases = new Map();
    for (const c of suite.Cases ?? []) {
      dup(seenCases, c.Name, () => `Cas « ${c.Name} » déjà défini dans la suite « ${suite.Suite} »`);
      dup(seenIds, caseId(ns, suite, c), (other) => `GUID de cas déjà utilisé par ${basename(other)}`);
    }
  }

  // .msapr en accord avec le YAML : même comparaison que pp apps sync (planTests), sans écrire
  if (!msapr) return result;
  try {
    const { changed, added } = planTests(msapr, suites, appProps ?? {});
    if (changed) {
      const message = added
        ? 'tests/*.yaml absents du .msapr : `pp apps sync`'
        : suites.length || appProps
          ? 'tests du .msapr différents de tests/*.yaml : `pp apps sync` pour écrire le YAML dans l\'app, ou `pp apps tests pull` pour reprendre des tests modifiés dans Studio'
          : 'tests dans le .msapr mais aucun tests/*.yaml : `pp apps tests pull` pour les extraire, ou `pp apps sync` pour les retirer de l\'app';
      const file = suites[0]?.file ?? (existsSync(appFile) ? appFile : msapr);
      result.push({ file, line: 1, severity: 'error', rule: 'sync', message });
    }
  } catch (e) {
    result.push({ file: msapr, line: 1, severity: 'error', rule: 'sync', message: e.message });
  }
  return result;
}

export default {
  id: 'pa-tests',
  description: 'Tests Test Studio des canvas apps : schéma de tests/*.yaml, unicité des noms et GUID, .msapr synchronisé',
  match: (file) => /[\\/]apps[\\/][^\\/]+[\\/]tests[\\/][^\\/]+\.ya?ml$/.test(file)
    || /[\\/]apps[\\/][^\\/]+[\\/][^\\/]+\.msapr$/.test(file),
  // Une seule passe par app : le .msapr et les YAML d'un même dossier ne sont pas vérifiés deux fois
  run: (files) => [...new Set(files.map(appDirOf).filter(Boolean))].flatMap(diagnostics),
};
