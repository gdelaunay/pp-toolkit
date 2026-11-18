// pp apps [sync|add-table|new|export|tests] : tables Dataverse (apps/<App>/datasources.yaml), réglages (apps/<App>/settings.yaml),
// tests Test Studio (apps/<App>/tests/*.yaml) et composants des bibliothèques (libraries/) des canvas apps, écrits dans le .msapr comme Studio le ferait.
// Ensuite, pp pack / pp push ; pa-formulas les voit dès l'écriture.
import { randomBytes, randomUUID } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir, userInfo } from 'node:os';
import { basename, join, relative, resolve } from 'node:path';
import { styleText } from 'node:util';
import { packageEntries, writePackage } from '../../core/canvas-export.mjs';
import { addTable, appDirs, declaredTables, DECLARATION, generate, msaprOf, readSources, removeTable, session, tablesIn, writeDeclaration, writeSources } from '../../core/canvas-datasources.mjs';
import { libraryDependencies, libraryDirs, updateApp } from '../../core/canvas-libraries.mjs';
import { applySettings, declaredSettings, readProperties, SETTINGS, updateTags } from '../../core/canvas-settings.mjs';
import { testData } from '../../core/canvas-test-data.mjs';
import { applyTests, appNamespace, caseId, declaredAppTests, declaredRuntime, declaredTests, persistIds, readAppTests, suiteId, TESTS_DIR, writeTestsYaml } from '../../core/canvas-tests.mjs';
import { runTests } from '../../engine/fx/index.mjs';
import { AppModel } from '../../validators/pa-formulas/model.mjs';
import { pac } from '../../core/pac.mjs';
import { confirm } from '../../core/prompt.mjs';
import { solutionSrc } from '../../core/solution.mjs';
import { ZipArchive } from '../../core/zip.mjs';
import { localized, tr } from '../../core/i18n.mjs';

function appDir(project, name) {
  const dirs = appDirs(project);
  const dir = dirs.find((d) => basename(d).toLowerCase() === name.toLowerCase());
  if (!dir) throw new Error(tr`App inconnue : ${name} (apps/ : ${dirs.map((d) => basename(d)).join(', ') || 'aucune'})`);
  return dir;
}


// Met le .msapr en accord avec datasources.yaml : tables déclarées absentes générées (toutes avec refresh), tables non
// déclarées retirées après confirmation. Les tables présentes ne sont pas régénérées : pp tables push le fait quand elles changent
async function syncApp(project, ctx, dir, { yes, refresh }) {
  const msapr = msaprOf(dir);
  const declared = declaredTables(dir);
  let sources = readSources(msapr);
  const removed = tablesIn(sources).filter((t) => !declared.includes(t.logicalName.toLowerCase()));
  console.log(styleText('bold', `\n${relative(project.root, dir)}`));

  if (removed.length) {
    for (const t of removed) console.log(tr`${styleText('red', '-')} ${t.logicalName} (« ${t.name} »), absente de ${DECLARATION}`);
    const ok = yes || (process.stdin.isTTY && await confirm(tr`Retirer ces tables de l'app ?`, 'n'));
    if (ok) for (const t of removed) sources = removeTable(sources, t.logicalName);
    else console.log(styleText('yellow', tr`Tables gardées : ajoute-les à ${DECLARATION} pour ne plus voir ce message${process.stdin.isTTY ? '' : tr`, ou relance avec --yes pour les retirer`}.`));
  }
  const present = new Set(tablesIn(sources).map((t) => t.logicalName.toLowerCase()));
  const kept = refresh ? [] : declared.filter((t) => present.has(t));
  if (kept.length) console.log(styleText('gray', tr`= ${kept.join(', ')} : déjà dans l'app, non régénérée(s) (--refresh pour relire leur schéma)`));
  for (const table of declared.filter((t) => !kept.includes(t))) {
    process.stdout.write(`${present.has(table) ? styleText('cyan', '~') : styleText('green', '+')} ${table}… `);
    const entries = await generate(ctx, table);
    sources = addTable(sources, entries);
    console.log(styleText('green', tr`✓ « ${entries.source.Name} », ${entries.optionSets.length} choix`));
  }
  writeSources(msapr, sources);
}

// Écrit settings.yaml dans le .msapr, et l'affichage dans les Tags du meta.xml de la solution ; affiche les réglages changés
function syncSettings(project, dir) {
  const declared = declaredSettings(dir);
  if (!declared) return;
  const msapr = msaprOf(dir);
  const changes = applySettings(msapr, declared);
  for (const c of changes) console.log(`${styleText('cyan', '~')} ${c.section}.${c.name} : ${JSON.stringify(c.from)} → ${JSON.stringify(c.to)}`);
  if (!changes.length) console.log(styleText('gray', tr`${SETTINGS} : réglages à jour`));
  const meta = join(solutionSrc(project), 'CanvasApps', `${basename(dir)}.meta.xml`);
  const updated = existsSync(meta) && updateTags(readFileSync(meta, 'utf8'), readProperties(msapr));
  if (updated) {
    writeFileSync(meta, updated);
    console.log(tr`${styleText('cyan', '~')} ${relative(project.root, meta)} : Tags d'affichage`);
  }
}

// Écrit tests/*.yaml dans le .msapr (msapp/AppTests/<id>.json) ; affiche les suites et cas ajoutés, retirés ou modifiés
function syncTests(project, dir) {
  const declared = declaredTests(dir);
  if (!declared) return;
  const msapr = msaprOf(dir);
  const res = applyTests(msapr, declared, declaredAppTests(dir));
  for (const line of res.changes) {
    const mark = line.startsWith('+') ? 'green' : line.startsWith('-') ? 'red' : 'cyan';
    console.log(styleText(mark, line.trimStart()[0]) + ' ' + line.trimStart().slice(1));
  }
  // GUID dérivés des noms : écrits dans le YAML pour que le play link ne bouge plus, même si la suite est renommée
  for (const { file, suite } of declared) persistIds(file, appNamespace(msapr), suite);
  console.log(res.changed
    ? styleText('gray', tr`${TESTS_DIR}/ : ${res.changes.length || 'aucun'} changement(s) écrit(s) dans ${res.entry}`)
    : styleText('gray', tr`${TESTS_DIR}/ : tests à jour`));
}

// pp apps tests pull <App> : extrait les tests du .msapr vers apps/<App>/tests/*.yaml
function pullTests(project, [name]) {
  if (!name) throw new Error(tr`Usage : pp apps tests pull <App>`);
  const dir = appDir(project, name);
  const msapr = msaprOf(dir);
  if (!readAppTests(msapr)) throw new Error(tr`${name} : aucun test dans l'app (créés dans Studio, puis publiés)`);
  const written = writeTestsYaml(dir, msapr);
  for (const file of written) console.log(`${styleText('green', '+')} ${relative(project.root, file)}`);
  console.log(styleText('green', tr`\nTests extraits dans ${relative(project.root, join(dir, TESTS_DIR))}/.`)
    + tr` \`pp apps sync\` les réécrit dans le .msapr à partir de ces fichiers.`);
}

// pp apps tests sync [App…] : écrit tests/*.yaml dans le .msapr des apps concernées
function syncTestsOnly(project, names) {
  const dirs = names.length ? names.map((n) => appDir(project, n)) : appDirs(project).filter((d) => existsSync(join(d, TESTS_DIR)));
  if (!dirs.length) throw new Error(tr`Aucune app avec ${TESTS_DIR}/ : \`pp apps tests pull <App>\` extrait les tests créés dans Studio.`);
  for (const dir of dirs) {
    console.log(styleText('bold', `\n${relative(project.root, dir)}`));
    syncTests(project, dir);
  }
  console.log(styleText('green', tr`\n.msapr à jour.`) + tr` \`pp pack\` ou \`pp push\` pour les envoyer.`);
}

// pp apps tests run [App…] : joue les tests sur le runtime local (moteur Power Fx), sans publier l'app
function runTestsLocally(project, names) {
  const dirs = names.length ? names.map((n) => appDir(project, n)) : appDirs(project).filter((d) => existsSync(join(d, TESTS_DIR)));
  if (!dirs.length) throw new Error(tr`Aucune app avec ${TESTS_DIR}/ : \`pp apps tests pull <App>\` extrait les tests créés dans Studio.`);
  const totals = { passed: 0, failed: 0, skipped: 0 };
  let hookErrors = 0;
  for (const dir of dirs) {
    console.log(styleText('bold', `\n${relative(project.root, dir)}`));
    const declared = declaredTests(dir) ?? [];
    const ns = appNamespace(msaprOf(dir));
    const suites = declared.map(({ suite }) => ({
      id: suiteId(ns, suite), name: suite.Suite, description: suite.Description,
      cases: suite.Cases.map((c) => ({ id: caseId(ns, suite, c), name: c.Name, description: c.Description,
        steps: c.Steps.map((s) => ({ description: s.Description, formula: s.Formula })) })),
    }));
    const model = AppModel.load(dir, { runtime: true });
    const report = runTests({
      app: model.toJSON(), properties: declaredAppTests(dir), suites, data: testData(dir, model.dataSources), ...declaredRuntime(dir),
    });
    for (const suite of report) {
      console.log(`  ${suite.name}`);
      for (const c of suite.cases) {
        totals[c.status]++;
        const mark = { passed: styleText('green', '✓'), failed: styleText('red', '✗'), skipped: styleText('gray', '-') }[c.status];
        const detail = c.status === 'failed' ? styleText('red', ` — ${c.step ? tr`étape ${c.step} : ` : ''}${c.message}`)
          : c.status === 'skipped' ? styleText('gray', ` (${c.message})`) : '';
        console.log(`    ${mark} ${c.name}${detail}`);
      }
      if (suite.error) { hookErrors++; console.log(styleText('red', `    ✗ ${suite.error}`)); }
    }
  }
  const summary = tr`\n${totals.passed} réussi(s), ${totals.failed} échoué(s)${totals.skipped ? tr`, ${totals.skipped} ignoré(s)` : ''}`;
  console.log(totals.failed ? styleText('red', summary) : styleText('green', summary));
  if (totals.failed || hookErrors) process.exitCode = 1;
}

// Recopie dans l'app les composants des bibliothèques de libraries/ publiées depuis son dernier import
function syncLibraries(project, dir) {
  const changes = updateApp(project, dir);
  for (const line of changes) console.log(`${styleText(line[0] === '!' ? 'yellow' : 'cyan', line[0])}${line.slice(1)}`);
  if (!changes.length && libraryDependencies(msaprOf(dir)).length) console.log(styleText('gray', tr`Composants de bibliothèque à jour`));
}

async function sync(project, names, options) {
  const usesLibraries = (d) => libraryDependencies(msaprOf(d)).some((dep) => existsSync(join(project.paths.libraries, dep.LibraryLogicalName)));
  const managed = (d) => existsSync(join(d, DECLARATION)) || existsSync(join(d, SETTINGS)) || existsSync(join(d, TESTS_DIR)) || usesLibraries(d);
  const dirs = names.length ? names.map((n) => appDir(project, n)) : appDirs(project).filter(managed);
  if (!dirs.length) throw new Error(tr`Aucune app avec ${DECLARATION}, ${SETTINGS}, ${TESTS_DIR}/ ou composant de bibliothèque : \`pp apps add-table <App> <table…>\` crée le premier.`);
  for (const dir of dirs) {
    if (!managed(dir)) throw new Error(tr`${relative(project.root, dir)} : ni ${DECLARATION}, ni ${SETTINGS}, ni ${TESTS_DIR}/, ni composant de bibliothèque`);
  }
  const ctx = session(project);
  for (const dir of dirs) {
    if (existsSync(join(dir, DECLARATION))) await syncApp(project, ctx, dir, options);
    else console.log(styleText('bold', `\n${relative(project.root, dir)}`));
    syncSettings(project, dir);
    syncTests(project, dir);
    syncLibraries(project, dir);
  }
  console.log(styleText('green', tr`\n.msapr à jour.`) + tr` \`pp pack\` ou \`pp push\` pour les envoyer.`);
}

// Ajoute des tables à datasources.yaml (créé au besoin avec les tables déjà dans l'app), puis synchronise l'app
async function addTables(project, [name, ...tables], options) {
  if (!name || !tables.length) throw new Error(tr`Usage : pp apps add-table <App> <table…> (noms logiques)`);
  const dir = appDir(project, name);
  const declared = declaredTables(dir) ?? tablesIn(readSources(msaprOf(dir))).map((t) => t.logicalName.toLowerCase());
  const added = tables.map((t) => t.toLowerCase()).filter((t) => !declared.includes(t));
  const ctx = session(project);
  const { catalog } = await ctx();
  for (const table of added) if (!catalog.has(table)) throw new Error(tr`Table inconnue dans l'environnement : ${table}`);
  writeDeclaration(dir, [...declared, ...added]);
  console.log(styleText('gray', `${relative(project.root, join(dir, DECLARATION))} : ${added.length ? tr`${added.join(', ')} ajoutée(s)` : tr`déjà à jour`}`));
  await syncApp(project, ctx, dir, options);
  console.log(styleText('green', tr`\nSources de données écrites dans le .msapr.`) + tr` \`pp pack\` ou \`pp push\` pour les envoyer.`);
}


// Valeurs propres au format, d'après deux apps vides créées dans Studio (tablette : celles du modèle)
const FORMATS = {
  tablette: { width: 1366, height: 768, orientation: 'landscape', appType: 'DesktopOrTablet', formFactor: 'Tablet', minScreen: 320, breakpoints: '[600, 900, 1200]' },
  telephone: { width: 640, height: 1136, orientation: 'portrait', appType: 'Phone', formFactor: 'Phone', minScreen: 640, breakpoints: '[1200, 1800, 2400]' },
};

// Nouvelle app vide d'après templates/apps/canvas/ : sources dans apps/<nom>/, déclaration et .msapp dans la solution du projet.
// library : bibliothèque de composants (libraries/<nom>/), comme une app téléphone avec le type ComponentLibrary (relevé sur une bibliothèque Studio)
export async function create(project, [displayName], { format = 'tablette', template: templateName = 'canvas', library = false }) {
  if (!displayName) throw new Error(library ? tr`Usage : pp libraries new <Nom>` : tr`Usage : pp apps new <Nom> [--format tablette|telephone] [--template <nom>]`);
  if (library) format = 'telephone';
  const f = FORMATS[format];
  if (!f) throw new Error(tr`Format inconnu : ${format} (${Object.keys(FORMATS).join(' ou ')})`);
  const templates = join(import.meta.dirname, '../../templates/apps');
  const template = join(templates, templateName);
  if (!existsSync(template)) throw new Error(tr`Modèle inconnu : ${templateName} (templates/apps/ : ${readdirSync(templates).join(', ')})`);
  const src = solutionSrc(project);
  const solutionXml = join(src, 'Other', 'Solution.xml');
  const xml = readFileSync(solutionXml, 'utf8');
  const prefix = xml.match(/<CustomizationPrefix>([^<]+)</)?.[1];
  if (!prefix) throw new Error(tr`${relative(project.root, solutionXml)} : préfixe de l'éditeur introuvable`);
  const slug = displayName.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
  if (!slug) throw new Error(tr`Nom invalide : ${displayName}`);
  const parent = library ? project.paths.libraries : project.paths.apps;
  const taken = [...appDirs(project), ...libraryDirs(project)].filter((d) => basename(d).toLowerCase().startsWith(`${prefix}_${slug}_`));
  if (taken.length) throw new Error(tr`${displayName} existe déjà : ${relative(project.root, taken[0])}`);
  const name = `${prefix}_${slug}_${randomBytes(3).toString('hex').slice(0, 5)}`;

  // Sources : Src/*.pa.yaml et .msapr (nom, identifiant, format)
  const dir = join(parent, name);
  // Pas de cpSync : il fait planter Node 24 sous Windows (0xC0000409)
  mkdirSync(join(dir, 'Src'), { recursive: true });
  for (const file of readdirSync(join(template, 'Src'))) copyFileSync(join(template, 'Src', file), join(dir, 'Src', file));
  // Bibliothèque : un composant vide, comme Studio à la création ; sans composant, Studio l'ouvre comme une app et ne l'enregistre pas
  if (library) {
    mkdirSync(join(dir, 'Src', 'Components'));
    writeFileSync(join(dir, 'Src', 'Components', 'Composant1.pa.yaml'), 'ComponentDefinitions:\n  Composant1:\n    DefinitionType: CanvasComponent\n    AllowCustomization: true\n');
    const editorState = join(dir, 'Src', '_EditorState.pa.yaml');
    writeFileSync(editorState, `${readFileSync(editorState, 'utf8').trimEnd()}\n  ComponentDefinitionsOrder:\n    - Composant1\n`);
  }
  const msapr = join(dir, `${name}_DocumentUri.msapr`);
  copyFileSync(join(template, 'app.msapr'), msapr);
  const archive = ZipArchive.open(msapr);
  const id = randomUUID();
  const properties = JSON.parse(archive.read('Properties.json'));
  Object.assign(properties, {
    Name: displayName, Id: id, FileID: id,
    DocumentLayoutWidth: f.width, DocumentLayoutHeight: f.height, DocumentLayoutOrientation: f.orientation, DocumentAppType: f.appType,
  });
  if (library) Object.assign(properties, { DocumentType: 'ComponentLibrary', DocumentLayoutScaleToFit: true, DefaultConnectedDataSourceMaxGetRowsCount: 500 });
  archive.write('Properties.json', Buffer.from(JSON.stringify(properties, null, 2)));
  const publish = JSON.parse(archive.read('PublishInfo.json'));
  archive.write('PublishInfo.json', Buffer.from(JSON.stringify({ ...publish, AppName: displayName })));
  const app = JSON.parse(archive.read('Controls/1.json'));
  const rules = { MinScreenHeight: String(f.minScreen), MinScreenWidth: String(f.minScreen), SizeBreakpoints: f.breakpoints };
  for (const rule of app.TopParent.Rules) if (rule.Property in rules) rule.InvariantScript = rules[rule.Property];
  archive.write('Controls/1.json', Buffer.from(JSON.stringify(app, null, 2)));
  archive.flush();
  // Réglages par défaut du modèle (settings.yaml), gardés dans l'app pour pp apps sync et pa-settings
  if (!library) {
    copyFileSync(localized(join(template, SETTINGS)), join(dir, SETTINGS));
    applySettings(msapr, declaredSettings(dir));
  }

  // Solution : déclaration, image, identités, composant racine, puis .msapp packé depuis les sources
  const apps = join(src, 'CanvasApps');
  mkdirSync(apps, { recursive: true });
  const meta = readFileSync(join(template, 'app.meta.xml'), 'utf8')
    .replaceAll('{{name}}', name)
    .replace('{{displayName}}', displayName.replace(/&/g, '&amp;').replace(/</g, '&lt;'))
    .replace('{{version}}', new Date().toISOString().replace(/\.\d+Z$/, 'Z'))
    .replace('<CanvasAppType>0<', `<CanvasAppType>${library ? 1 : 0}<`)
    .replace(/<Tags>(.*)<\/Tags>/, (_, tags) => `<Tags>${JSON.stringify({ ...JSON.parse(tags), primaryDeviceWidth: String(f.width), primaryDeviceHeight: String(library ? f.width : f.height), primaryFormFactor: f.formFactor })}</Tags>`);
  writeFileSync(join(apps, `${name}.meta.xml`), meta);
  copyFileSync(join(template, 'BackgroundImageUri'), join(apps, `${name}_BackgroundImageUri`));
  const identities = { __Version: '0.1', App: randomUUID(), Test_7F478737223C4B69: randomUUID(), Host: randomUUID(), Screen1: randomUUID() };
  writeFileSync(join(apps, `${name}_AdditionalUris0_identity.json`), JSON.stringify(identities));
  const root = `<RootComponent type="300" schemaName="${name}" behavior="0" />`;
  writeFileSync(solutionXml, xml.replace(/(\s*)<\/RootComponents>/, (m, indent) => `${indent}  ${root}${m}`));
  await pac('canvas', 'pack', '--sources', dir, '--msapp', join(apps, `${name}_DocumentUri.msapp`), '--layout', 'SourceCode', '--overwrite');

  const what = library ? tr`Bibliothèque ${displayName} créée` : tr`App ${displayName} créée (${format})`;
  console.log(styleText('green', `\n${what} : ${relative(project.root, dir)}/`)
    + tr`\n\`pp push\`, puis ouvrir ${library ? tr`la bibliothèque` : 'l\'app'} dans Studio, l'enregistrer et la publier (exigence de pac pour une app packée depuis le YAML), puis \`pp pull\`.`);
}

// Package hors solution (make.powerapps.com : « Importer une app canvas ») d'après l'app de la solution, .msapp repacké depuis les sources
async function exportApp(project, [name], { out, env }) {
  if (!name) throw new Error(tr`Usage : pp apps export <App> [--out <fichier.zip>]`);
  if (libraryDirs(project).some((d) => basename(d).toLowerCase() === name.toLowerCase())) {
    throw new Error(tr`${name} est une bibliothèque de composants : hors solution, seules les apps s'exportent`);
  }
  const dir = appDir(project, name);
  const app = basename(dir);
  const apps = join(solutionSrc(project), 'CanvasApps');
  const meta = join(apps, `${app}.meta.xml`);
  const identity = join(apps, `${app}_AdditionalUris0_identity.json`);
  if (!existsSync(meta) || !existsSync(identity)) throw new Error(tr`${app} absente de la solution (${relative(project.root, apps)}) : lance \`pp pull\``);
  if (libraryDependencies(msaprOf(dir)).length) {
    console.warn(styleText('yellow', tr`${app} importe des composants de bibliothèque : dépendance de solution, que le package ne porte pas.`));
  }

  const tmp = mkdtempSync(join(tmpdir(), 'pp-export-'));
  try {
    const msapp = join(tmp, `${app}.msapp`);
    await pac('canvas', 'pack', '--sources', dir, '--msapp', msapp, '--layout', 'SourceCode', '--overwrite');
    const image = join(apps, `${app}_BackgroundImageUri`);
    const entries = packageEntries(readFileSync(meta, 'utf8'), {
      msapp: readFileSync(msapp),
      identity: readFileSync(identity),
      image: existsSync(image) ? readFileSync(image) : undefined,
    }, { creator: project.pac?.user ?? userInfo().username, environment: env });
    const file = out ? resolve(out) : join(project.paths.out, `${app}.zip`);
    mkdirSync(join(file, '..'), { recursive: true });
    writePackage(file, entries);
    console.log(styleText('green', tr`\nPackage exporté : ${relative(project.root, file)}`)
      + tr`\nÀ importer dans make.powerapps.com : Applications > Importer une app canvas.`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

// Seule la génération des tables de datasources.yaml appelle l'environnement
export const online = ([action = 'sync'], project) =>
  action === 'add-table' || (action === 'sync' && appDirs(project).some((d) => existsSync(join(d, DECLARATION))));

export default async function apps(project, { args, yes, refresh, format, template, out, env }) {
  const [action = 'sync', ...rest] = args;
  if (action === 'sync') return sync(project, rest, { yes, refresh });
  if (action === 'add-table') return addTables(project, rest, { yes });
  if (action === 'new') return create(project, rest, { format, template });
  if (action === 'export') return exportApp(project, rest, { out, env });
  if (action === 'tests') {
    const [sub = 'sync', ...subRest] = rest;
    if (sub === 'pull') return pullTests(project, subRest);
    if (sub === 'sync') return syncTestsOnly(project, subRest);
    if (sub === 'run') return runTestsLocally(project, subRest);
    throw new Error(tr`Action inconnue : pp apps tests ${sub} (pull, sync ou run)`);
  }
  throw new Error(tr`Action inconnue : ${action} (sync, add-table, new, export ou tests)`);
}
