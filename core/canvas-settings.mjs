// Réglages d'une canvas app (Studio : Paramètres), déclarés dans apps/<App>/settings.yaml en noms lisibles et écrits dans
// msapp/Properties.json du .msapr par `pp apps sync`. Correspondances relevées par allers-retours Studio (changer un réglage,
// publier, pp pull, diff) : reference/app-settings.md. Seuls les réglages listés dans le fichier sont imposés, les autres
// gardent la valeur de l'app.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { readZipEntry, writeZipEntry } from './zip.mjs';

export const SETTINGS = 'settings.yaml';
const PROPERTIES = 'msapp/Properties.json';

// Limite de lignes de données : bornes de Studio
const MAX_ROWS = 2000;

const property = (key, type) => ({ get: (p) => p[key], set: (p, v) => { p[key] = v; }, type });
const flag = (key, verified = false) => ({
  flag: key, verified, type: 'boolean',
  get: (p) => p.AppPreviewFlagsMap?.[key],
  set: (p, v) => { p.AppPreviewFlagsMap = { ...p.AppPreviewFlagsMap, [key]: v }; },
});

// Section de settings.yaml → réglage → { label (Studio), tab, get, set, type, values?, flag?, verified }
// Mises à jour : la valeur YAML est celle de l'indicateur. Pour les libellés Studio « Désactiver… », Activé dans Studio = false.
export const CATALOG = {
  General: {
    Description: { label: 'Description', ...property('AppDescription', 'string'), verified: true },
    DataRowLimit: { label: 'Limite de lignes de données', ...property('DefaultConnectedDataSourceMaxGetRowsCount', 'integer'), verified: true },
    DebugPublishedApp: { label: 'Déboguer l\'application publiée', ...flag('generatedebugpublishedapp', true) },
    AutoCreateEnvironmentVariables: { label: 'Créer automatiquement des variables d\'environnement pendant l\'ajout de sources de données', ...flag('autocreateenvironmentvariables', true) },
    AppOnStart: { label: 'Activer la propriété App.OnStart', ...flag('enableonstart', true) },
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
    MaintainAspectRatio: { label: 'Verrouiller le rapport hauteur/largeur', ...property('DocumentLayoutMaintainAspectRatio', 'boolean'), verified: true },
    LockOrientation: { label: 'Verrouiller l\'orientation', ...property('DocumentLayoutLockOrientation', 'boolean'), verified: true },
    ShowStatusBar: { label: 'Afficher la zone de notifications de l\'appareil mobile', ...property('ShowStatusBar', 'boolean'), verified: true },
  },
  Updates: {
    // Nouveau
    ModernControls: { label: 'Contrôles et thèmes modernes', tab: 'Nouveau', ...flag('fluentv9controlspreview', true) },
    ExpandedSaveDataSupport: { label: 'Prise en charge média étendue pour les SaveData sur les applications mobiles Power Apps', tab: 'Nouveau', ...flag('expandedsavedatasupport') },
    CopilotCommentFormulas: { label: 'Formules générées avec les commentaires par Copilot', tab: 'Nouveau', ...flag('commentgeneratedformulasv2') },
    SharePointSelects: { label: 'Sélection de colonne explicite pour SharePoint Online', tab: 'Nouveau', ...flag('sharepointselectsenabled') },
    UpdateIfDelegation: { label: 'Activer la délégation pour UpdateIf et RemoveIf', tab: 'Nouveau', ...flag('enableupdateifdelegation') },
    OptimizeStartScreenLoad: { label: 'Activer le chargement des écrans inutilisés avec App.StartScreen', tab: 'Nouveau', ...flag('optimizestartscreenpublishedappload', true) },
    EnhancedComponentProperties: { label: 'Propriétés du composant amélioré', tab: 'Nouveau', ...flag('behaviorpropertyui') },
    UserDefinedTypes: { label: 'Types définis par l\'utilisateur', tab: 'Nouveau', ...flag('userdefinedtypes', true) },
    // Aperçu
    KeepRecentScreensLoaded: { label: 'Conserver en mémoire les écrans visités récemment', tab: 'Aperçu', ...flag('keeprecentscreensloaded', true) },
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
    ExperimentalSqlConnector: { label: 'Activer le connecteur amélioré de Microsoft SQL Server (inversé)', tab: 'Mis hors service', ...flag('useexperimentalsqlconnector', true) },
    DataverseActions: { label: 'Désactiver l\'accès aux actions Microsoft Dataverse', tab: 'Mis hors service', ...flag('dataverseactionsenabled') },
    ExplicitColumnSelection: { label: 'Désactiver la sélection de colonnes explicites', tab: 'Mis hors service', ...flag('projectionmapping') },
    ErrorHandling: { label: 'Désactiver la gestion des erreurs au niveau des formules', tab: 'Mis hors service', ...flag('errorhandling', true) },
    DelayLoadScreens: { label: 'Désactiver le chargement retardé', tab: 'Mis hors service', ...flag('delayloadscreens', true) },
    NonBlockingOnStart: { label: 'Désactiver la règle OnStart non bloquante', tab: 'Mis hors service', ...flag('usenonblockingonstartrule', true) },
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
      const setting = section === FLAGS ? flag(name, true) : CATALOG[section][name];
      if (!setting) fail(`réglage inconnu '${section}.${name}' (voir reference/app-settings.md)`);
      checkValue(`${section}.${name}`, setting, value, fail);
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
  return JSON.parse(readZipEntry(msapr, PROPERTIES).toString('utf8').replace(/^﻿/, ''));
}

// Réglages dont la valeur du .msapr diffère : [{ section, name, from, to }]
export function settingsDiff(properties, declared) {
  return declared.filter(({ setting, value }) => setting.get(properties) !== value)
    .map(({ section, name, setting, value }) => ({ section, name, from: setting.get(properties), to: value }));
}

// Écrit les réglages déclarés dans le .msapr ; renvoie les changements (vide : fichier non réécrit)
export function applySettings(msapr, declared) {
  const properties = readProperties(msapr);
  const changes = settingsDiff(properties, declared);
  if (!changes.length) return changes;
  for (const { setting, value } of declared) setting.set(properties, value);
  writeZipEntry(msapr, PROPERTIES, Buffer.from(JSON.stringify(properties, null, 2)));
  return changes;
}

// Conteneurs AutoLayout dans Src/*.pa.yaml (disposition réactive), pour signaler une app en disposition fixe
export function autoLayoutFiles(appDir) {
  const src = join(appDir, 'Src');
  if (!existsSync(src)) return [];
  return readdirSync(src, { recursive: true }).map(String).filter((f) => f.endsWith('.pa.yaml'))
    .filter((f) => /^\s*Variant:\s*AutoLayout\s*$/m.test(readFileSync(join(src, f), 'utf8')));
}
