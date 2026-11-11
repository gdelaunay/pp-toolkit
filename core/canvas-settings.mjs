// Réglages d'une canvas app (Studio : Paramètres), déclarés dans apps/<App>/settings.yaml en noms lisibles et écrits dans
// msapp/Properties.json du .msapr par `pp apps sync` (et msapp/Header.json pour le moteur d'analyse). Correspondances relevées par allers-retours Studio (changer un réglage,
// publier, pp pull, diff) : reference/app-settings.md. Seuls les réglages listés dans le fichier sont imposés, les autres
// gardent la valeur de l'app.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { readZipEntry, ZipArchive } from './zip.mjs';
import { stripBom } from './fs.mjs';

export const SETTINGS = 'settings.yaml';
const PROPERTIES = 'msapp/Properties.json';
const HEADER = 'msapp/Header.json';

// Limite de lignes de données : bornes de Studio
const MAX_ROWS = 2000;

// Vérifié : correspondance vue dans un diff après bascule dans Studio (sinon déduite du libellé)
const property = (key, type) => ({ get: (p) => p[key], set: (p, v) => { p[key] = v; }, type, verified: true });
const flag = (key, verified = true) => ({
  flag: key, verified, type: 'boolean',
  get: (p) => p.AppPreviewFlagsMap?.[key],
  set: (p, v) => { p.AppPreviewFlagsMap = { ...p.AppPreviewFlagsMap, [key]: v }; },
});

// Section de settings.yaml → réglage → { label (Studio), tab, get, set, header?, type, values?, flag?, verified }
// Mises à jour : la valeur YAML est celle de l'indicateur. Pour les libellés Studio « Désactiver… », Activé dans Studio = false.
export const CATALOG = {
  General: {
    Description: { label: 'Description', ...property('AppDescription', 'string') },
    DataRowLimit: { label: 'Limite de lignes de données', ...property('DefaultConnectedDataSourceMaxGetRowsCount', 'integer') },
    DebugPublishedApp: { label: 'Déboguer l\'application publiée', ...flag('generatedebugpublishedapp') },
    AutoCreateEnvironmentVariables: { label: 'Créer automatiquement des variables d\'environnement pendant l\'ajout de sources de données', ...flag('autocreateenvironmentvariables') },
    AppOnStart: { label: 'Activer la propriété App.OnStart', ...flag('enableonstart') },
    // Studio ajoute en plus un écran avec un bouton de synchronisation hors connexion ; ici, seul l'indicateur est écrit
    Offline: { label: 'Peut être utilisé hors connexion', ...flag('enabledataverseoffline') },
  },
  Display: {
    Layout: {
      label: 'Disposition de l\'application', type: 'enum', values: ['Responsive', 'Fixed'], verified: true,
      get: (p) => (p.DocumentLayoutScaleToFit ? 'Fixed' : 'Responsive'),
      set: (p, v) => { p.DocumentLayoutScaleToFit = v === 'Fixed'; },
    },
    // Largeur et hauteur permutées comme dans Studio ; les contrôles ne sont pas redimensionnés (Studio les réduit, à chaque bascule)
    Orientation: {
      label: 'Orientation', type: 'enum', values: ['Portrait', 'Landscape'], verified: true,
      get: (p) => (p.DocumentLayoutOrientation === 'landscape' ? 'Landscape' : 'Portrait'),
      set: (p, v) => {
        const landscape = v === 'Landscape';
        const [small, large] = [p.DocumentLayoutWidth, p.DocumentLayoutHeight].sort((a, b) => a - b);
        Object.assign(p, { DocumentLayoutOrientation: landscape ? 'landscape' : 'portrait', DocumentLayoutWidth: landscape ? large : small, DocumentLayoutHeight: landscape ? small : large });
      },
    },
    MaintainAspectRatio: { label: 'Verrouiller le rapport hauteur/largeur', ...property('DocumentLayoutMaintainAspectRatio', 'boolean') },
    LockOrientation: { label: 'Verrouiller l\'orientation', ...property('DocumentLayoutLockOrientation', 'boolean') },
    ShowStatusBar: { label: 'Afficher la zone de notifications de l\'appareil mobile', ...property('ShowStatusBar', 'boolean') },
  },
  Updates: {
    // Nouveau
    ModernControls: { label: 'Contrôles et thèmes modernes', tab: 'Nouveau', ...flag('fluentv9controlspreview') },
    // Repris aussi dans Header.json, comme Studio
    NewAnalysisEngine: {
      label: 'Nouveau moteur d\'analyse et nouvelles fonctions définies par l\'utilisateur', tab: 'Nouveau', ...flag('dataflowanalysisenabled'),
      header: (h, v) => { h.AnalysisOptions = { ...h.AnalysisOptions, DataflowAnalysisEnabled: v, DataflowAnalysisFlagStateToggledByUser: true }; },
    },
    ExpandedSaveDataSupport: { label: 'Prise en charge média étendue pour les SaveData sur les applications mobiles Power Apps', tab: 'Nouveau', ...flag('expandedsavedatasupport') },
    CopilotCommentFormulas: { label: 'Formules générées avec les commentaires par Copilot', tab: 'Nouveau', ...flag('commentgeneratedformulasv2') },
    SharePointSelects: { label: 'Sélection de colonne explicite pour SharePoint Online', tab: 'Nouveau', ...flag('sharepointselectsenabled') },
    UpdateIfDelegation: { label: 'Activer la délégation pour UpdateIf et RemoveIf', tab: 'Nouveau', ...flag('enableupdateifdelegation') },
    OptimizeStartScreenLoad: { label: 'Activer le chargement des écrans inutilisés avec App.StartScreen', tab: 'Nouveau', ...flag('optimizestartscreenpublishedappload') },
    EnhancedComponentProperties: { label: 'Propriétés du composant amélioré', tab: 'Nouveau', ...flag('behaviorpropertyui', false) },
    UserDefinedTypes: { label: 'Types définis par l\'utilisateur', tab: 'Nouveau', ...flag('userdefinedtypes') },
    // Aperçu
    KeepRecentScreensLoaded: { label: 'Conserver en mémoire les écrans visités récemment', tab: 'Aperçu', ...flag('keeprecentscreensloaded') },
    EditInCopilotStudio: { label: 'Modifier dans Copilot Studio', tab: 'Aperçu', ...flag('enableeditinmcs') },
    NativeMobileRendering: { label: 'Optimiser pour les appareils', tab: 'Aperçu', ...flag('mobilenativerendering') },
    CopilotCreateFormula: { label: 'Copilot pour les formules', tab: 'Aperçu', ...flag('enablecreateaformula') },
    ProactiveControlRename: { label: 'Changement de nom du contrôle proactif', tab: 'Aperçu', ...flag('proactivecontrolrename') },
    // Expérimental
    EmbeddingUx: { label: 'Optimiser l\'apparence de l\'incorporation', tab: 'Expérimental', ...flag('enableappembeddingux') },
    AppInsightsErrorTracing: { label: 'Transmettre des erreurs à Azure Application Insights', tab: 'Expérimental', ...flag('appinsightserrortracing') },
    AppInsightsCorrelationTracing: { label: 'Activer le suivi de corrélation d\'Azure Application Insights', tab: 'Expérimental', ...flag('appinstrumentationcorrelationtracing') },
    WebBarcodeScanner: { label: 'Scanneur de codes-barres web', tab: 'Expérimental', ...flag('webbarcodescanner') },
    RowScopeRelationships: { label: 'Relations un-à-plusieurs et plusieurs-à-plusieurs de l\'étendue d\'enregistrement', tab: 'Expérimental', ...flag('enablerowscopeonetonexpand') },
    ImprovedKeyboardNavigation: { label: 'Amélioration de la navigation au clavier du canevas', tab: 'Expérimental', ...flag('improvedtabstopbehavior') },
    PdfFunction: { label: 'Fonction PDF', tab: 'Expérimental', ...flag('pdffunction') },
    SmartEmailValidation: { label: 'Validation intelligente de l\'adresse e-mail', tab: 'Expérimental', ...flag('smartemaildatacard') },
    FasterOfflineSync: { label: 'Synchronisation hors connexion plus rapide', tab: 'Expérimental', ...flag('offlineprofilegenerationemitscolumns') },
    // Mis hors service : les libellés « Désactiver… » sont inversés
    ExportImportComponents: { label: 'Exporter et importer les composants', tab: 'Mis hors service', ...flag('exportimportcomponents2') },
    ExperimentalSqlConnector: { label: 'Activer le connecteur amélioré de Microsoft SQL Server (inversé)', tab: 'Mis hors service', ...flag('useexperimentalsqlconnector') },
    DataverseActions: { label: 'Désactiver l\'accès aux actions Microsoft Dataverse', tab: 'Mis hors service', ...flag('dataverseactionsenabled') },
    ExplicitColumnSelection: { label: 'Désactiver la sélection de colonnes explicites', tab: 'Mis hors service', ...flag('projectionmapping') },
    ErrorHandling: { label: 'Désactiver la gestion des erreurs au niveau des formules', tab: 'Mis hors service', ...flag('errorhandling') },
    DelayLoadScreens: { label: 'Désactiver le chargement retardé', tab: 'Mis hors service', ...flag('delayloadscreens') },
    NonBlockingOnStart: { label: 'Désactiver la règle OnStart non bloquante', tab: 'Mis hors service', ...flag('usenonblockingonstartrule') },
    DelayControlRendering: { label: 'Désactiver l\'optimisation du niveau de performance pour les contrôles masqués', tab: 'Mis hors service', ...flag('delaycontrolrendering') },
    SimplifiedTabIndex: { label: 'Désactiver l\'index d\'onglet simplifié', tab: 'Mis hors service', ...flag('zeroalltabindexes') },
    FormulaDataPrefetch: { label: 'Désactiver la pré-extraction au niveau des formules', tab: 'Mis hors service', ...flag('formuladataprefetch') },
    ExcelOnlineBusinessV2: { label: 'Désactiver le nouveau format de date du connecteur Microsoft Excel Online Business', tab: 'Mis hors service', ...flag('enableexcelonlinebusinessv2connector') },
    SaveLoadClearDataOnWeb: { label: 'Désactivez SaveData, LoadData et ClearData sur le lecteur web.', tab: 'Mis hors service', ...flag('enablesaveloadcleardataonweb') },
    DataTableV2: { label: 'Activer la sélection améliorée du contrôle de table de données et la propriété Value', tab: 'Mis hors service', ...flag('datatablev2control') },
  },
};

// Flags : indicateurs bruts de AppPreviewFlagsMap absents de l'écran Paramètres (powerfxv1…), par leur nom de clé
const FLAGS = 'Flags';

// Réglages de settings.yaml : [{ section, name, value, setting }], undefined sans fichier. Erreurs de forme levées.
export function declaredSettings(appDir) {
  const file = join(appDir, SETTINGS);
  if (!existsSync(file)) return undefined;
  const data = parse(readFileSync(file, 'utf8')) ?? {};
  const fail = (message) => { throw new Error(`${SETTINGS} : ${message}`); };
  if (typeof data !== 'object' || Array.isArray(data)) fail('le fichier doit contenir des sections (General, Display, Updates, Flags)');
  const result = [];
  for (const [section, entries] of Object.entries(data)) {
    if (section !== FLAGS && !CATALOG[section]) fail(`section inconnue '${section}' (${[...Object.keys(CATALOG), FLAGS].join(', ')})`);
    if (entries === null) continue;
    if (typeof entries !== 'object' || Array.isArray(entries)) fail(`${section} doit contenir des réglages (Nom: valeur)`);
    for (const [name, value] of Object.entries(entries)) {
      if (section === FLAGS && !/^[a-z0-9]+$/.test(name)) fail(`Flags.${name} : nom de clé de AppPreviewFlagsMap attendu (minuscules, ex. powerfxv1)`);
      const setting = section === FLAGS ? flag(name) : CATALOG[section][name];
      if (!setting) fail(`réglage inconnu '${section}.${name}' (voir reference/app-settings.md)`);
      checkValue(`${section}.${name}`, setting, value, fail);
      // Power Fx 1.0 : non proposé par Studio, et une app poussée avec l'indicateur ne s'ouvre plus dans Studio (relevé le 28/10/2026)
      if (section === FLAGS && name === 'powerfxv1' && value === true) fail('Flags.powerfxv1 : true refusé (Studio ne propose pas Power Fx 1.0, et une app poussée avec cet indicateur ne s’ouvre plus)');
      result.push({ section, name, value, setting });
    }
  }
  return result;
}

function checkValue(path, setting, value, fail) {
  const ok = {
    boolean: typeof value === 'boolean',
    string: typeof value === 'string',
    integer: Number.isInteger(value) && value >= 1 && value <= MAX_ROWS,
    enum: setting.values?.includes(value),
  }[setting.type];
  if (ok) return;
  const expected = { boolean: 'true ou false', string: 'un texte', integer: `un entier de 1 à ${MAX_ROWS}`, enum: setting.values?.join(' ou ') }[setting.type];
  fail(`${path} : ${JSON.stringify(value)}, attendu ${expected}`);
}

export function readProperties(msapr) {
  return JSON.parse(stripBom(readZipEntry(msapr, PROPERTIES).toString('utf8')));
}

// Réglages dont la valeur du .msapr diffère : [{ section, name, from, to }]
export function settingsDiff(properties, declared) {
  return declared.filter(({ setting, value }) => setting.get(properties) !== value)
    .map(({ section, name, setting, value }) => ({ section, name, from: setting.get(properties), to: value }));
}

// Propriétés après application des réglages déclarés (copie)
export function resolve(properties, declared) {
  const result = structuredClone(properties);
  for (const { setting, value } of declared) setting.set(result, value);
  return result;
}

// Dépendances imposées par Studio (il refuse la bascule) : messages d'erreur sur l'état des propriétés
export function dependencyErrors(properties) {
  const on = (name) => CATALOG.Updates[name].get(properties) !== false;
  if (on('NewAnalysisEngine')) return [];
  return ['ModernControls', 'UserDefinedTypes'].filter(on)
    .map((name) => `Updates.NewAnalysisEngine à false exige Updates.${name} à false (Studio refuse sinon)`);
}

// Écrit les réglages déclarés dans le .msapr ; renvoie les changements (vide : fichier non réécrit).
// Une seule archive ouverte : Properties.json et Header.json sont écrits ensemble, un seul flush.
export function applySettings(msapr, declared) {
  const archive = ZipArchive.open(msapr);
  const before = JSON.parse(stripBom(archive.read(PROPERTIES).toString('utf8')));
  const changes = settingsDiff(before, declared);
  if (!changes.length) return changes;
  const properties = resolve(before, declared);
  const errors = dependencyErrors(properties);
  if (errors.length) throw new Error(`${SETTINGS} : ${errors.join(' ; ')}`);
  archive.write(PROPERTIES, Buffer.from(JSON.stringify(properties, null, 2)));
  const headed = declared.filter(({ setting }) => setting.header);
  if (headed.length) {
    const header = JSON.parse(stripBom(archive.read(HEADER).toString('utf8')));
    for (const { setting, value } of headed) setting.header(header, value);
    archive.write(HEADER, Buffer.from(JSON.stringify(header)));
  }
  archive.flush();
  return changes;
}

// Tags du meta.xml de la solution qui répètent l'affichage (Studio les recalcule seulement à l'enregistrement) ;
// renvoie le meta.xml mis à jour, ou undefined s'il est déjà à jour
export function updateTags(metaXml, properties) {
  const match = metaXml.match(/<Tags>(.*)<\/Tags>/);
  if (!match) return undefined;
  const tags = JSON.parse(match[1].replace(/&quot;/g, '"'));
  const portrait = properties.DocumentLayoutOrientation !== 'landscape';
  const lock = properties.DocumentLayoutLockOrientation;
  const wanted = {
    primaryDeviceWidth: String(properties.DocumentLayoutWidth),
    primaryDeviceHeight: String(properties.DocumentLayoutHeight),
    supportsPortrait: String(!lock || portrait),
    supportsLandscape: String(!lock || !portrait),
    showStatusBar: String(properties.ShowStatusBar),
  };
  if (Object.entries(wanted).every(([k, v]) => tags[k] === v)) return undefined;
  return metaXml.replace(match[0], `<Tags>${JSON.stringify({ ...tags, ...wanted })}</Tags>`);
}

// Conteneurs AutoLayout dans Src/*.pa.yaml (disposition réactive), pour signaler une app en disposition fixe
export function autoLayoutFiles(appDir) {
  const src = join(appDir, 'Src');
  if (!existsSync(src)) return [];
  return readdirSync(src, { recursive: true }).map(String).filter((f) => f.endsWith('.pa.yaml'))
    .filter((f) => /^\s*Variant:\s*AutoLayout\s*$/m.test(readFileSync(join(src, f), 'utf8')));
}
