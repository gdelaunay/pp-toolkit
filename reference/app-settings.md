# Réglages des canvas apps

Correspondance entre l'écran **Paramètres** de Power Apps Studio et les fichiers de l'app. Relevé le 28/10/2026 sur Studio 3.26102.13 (environnement dev-gd, app téléphone), par allers-retours dans les deux sens : changer un réglage dans Studio, publier, `pp pull` et comparer le `.msapr` ; ou écrire la clé hors Studio, `pp push` et lire l'écran Paramètres.

- **Nom YAML** : clé de `apps/<App>/settings.yaml` (section entre parenthèses), voir [docs/canvas.md](../docs/canvas.md#réglages-de-lapp). Code : `core/canvas-settings.mjs`.
- **Vérifié** : la clé a été vue changer dans le diff quand on a basculé le réglage dans Studio, ou le bouton de Studio a changé d'état quand on a basculé la clé hors Studio (`pp apps sync`, `pp push`). Une seule correspondance reste déduite : « Propriétés du composant amélioré ».
- Sauf mention, la clé est dans `msapp/Properties.json` ; « flag » = `AppPreviewFlagsMap.<clé>`.

## Général

| Libellé Studio | Nom YAML (General) | Clé | Valeurs (défaut d'une app neuve en premier) | Vérifié |
|---|---|---|---|---|
| Nom | — | `Name`, `PublishInfo.json` `AppName`, `meta.xml` `DisplayName` | | non géré (posé par `pp apps new`) |
| Description | `Description` | `AppDescription` | `""` / texte (le `meta.xml` garde `<Description xsi:nil="true">`) | oui |
| Icône (« Modifier ») | — | `Resources/PublishInfo.json` `IconName` | `Edit` | non (lu seulement) |
| Remplissage d'arrière-plan de l'icône | — | `PublishInfo.json` `BackgroundColor` et `meta.xml` `<BackgroundColor>` | `RGBA(0,176,240,1)` ; Studio réécrit au format `rgba(r, g, b, 1)` | oui, non géré |
| Remplissage de l'icône | — | `PublishInfo.json` `IconColor` | `RGBA(255,255,255,1)` | non (lu seulement) |
| Enregistrement automatique | — | aucune (réglage du navigateur) | | oui : rien ne change |
| Peut être utilisé hors connexion | `Offline` | flag `enabledataverseoffline` | false / true | oui. À l'activation, Studio choisit le profil « Généré automatiquement » (`ManualOfflineProfileId` reste `""`, il ne sert qu'à un profil manuel) et **ajoute un écran** `Screen2` (en-tête, nom de l'app, bouton de synchronisation `ShowHostInfo(HostInfo.OfflineSync)`, en contrôles modernes) ; `pp apps sync` n'écrit que l'indicateur |
| Limite de lignes de données | `DataRowLimit` | `DefaultConnectedDataSourceMaxGetRowsCount` | 500 / 1 à 2000 | oui |
| Déboguer l'application publiée | `DebugPublishedApp` | flag `generatedebugpublishedapp` | false / true | oui |
| Créer automatiquement des variables d'environnement pendant l'ajout de sources de données | `AutoCreateEnvironmentVariables` | flag `autocreateenvironmentvariables` | false / true | oui |
| Activer la propriété App.OnStart | `AppOnStart` | flag `enableonstart` | true / false | oui |

## Affichage

| Libellé Studio | Nom YAML (Display) | Clé | Valeurs | Vérifié |
|---|---|---|---|---|
| Disposition de l'application | `Layout` | `DocumentLayoutScaleToFit` | Fixe = `Fixed` = true (défaut) / Réactif = `Responsive` = false | oui |
| Orientation | `Orientation` | `DocumentLayoutOrientation` (`portrait` / `landscape`), `DocumentLayoutWidth` et `DocumentLayoutHeight` permutés | `Portrait` / `Landscape` | oui |
| Verrouiller le rapport hauteur/largeur | `MaintainAspectRatio` | `DocumentLayoutMaintainAspectRatio` | true / false | oui |
| Verrouiller l'orientation | `LockOrientation` | `DocumentLayoutLockOrientation` | false / true | oui |
| Afficher la zone de notifications de l'appareil mobile | `ShowStatusBar` | `ShowStatusBar` | false / true | oui |

Comportements de Studio :
- En **Réactif**, Orientation et les deux verrouillages sont grisés mais gardent leur valeur. Repasser en **Fixe** réactive « Verrouiller le rapport hauteur/largeur ».
- Changer l'**orientation** dans Studio redimensionne tous les contrôles (facteur 640/1136) et l'aller-retour ne restaure pas la géométrie : chaque bascule réduit encore positions, tailles, polices. `pp apps sync` ne touche qu'à `Properties.json` : les contrôles ne bougent pas.
- Aucune liste de tailles d'écran n'est proposée (app téléphone).
- Le `meta.xml` de la solution répète l'affichage dans `Tags` : `primaryDeviceWidth`, `primaryDeviceHeight`, `showStatusBar`, et `supportsPortrait` / `supportsLandscape` (les deux à `"true"` sans verrouillage de l'orientation, sinon seule l'orientation courante). Studio ne les recalcule qu'à l'enregistrement ; `pp apps sync` les écrit aussi.

## Mises à jour

Studio range les indicateurs en quatre onglets. La valeur YAML (section `Updates`) est **celle de l'indicateur**, pas celle du bouton de Studio : pour les libellés « Désactiver… » de Mis hors service, Activé dans Studio = `false`.

### Nouveau

« Activées lorsque vous créez une nouvelle application, désactivées pour les applications existantes ». Une app vide créée par Studio avait pourtant `fluentv9controlspreview` à false (d'où `ModernControls: true` dans le modèle de `pp apps new`).

| Libellé Studio | Nom YAML | Flag | État relevé | Vérifié |
|---|---|---|---|---|
| Co-écriture | — | hors `.msapr` : `meta.xml` `Tags.coauthoringEnabled`, `multipleWritersEnabled`, `acceptedCoauthoringTerms` (`"true"` / `"false"`) | Activé | oui, non géré. Désactivée, le verrou d'édition devient exclusif |
| Contrôles et thèmes modernes | `ModernControls` | `fluentv9controlspreview` | Activé | oui |
| Nouveau moteur d'analyse et nouvelles fonctions définies par l'utilisateur | `NewAnalysisEngine` | `dataflowanalysisenabled`, repris dans `msapp/Header.json` `AnalysisOptions.DataflowAnalysisEnabled` (et `DataflowAnalysisFlagStateToggledByUser` passe à true) | Activé = true | oui. Studio refuse de le désactiver tant que « Contrôles et thèmes modernes » ou « Types définis par l'utilisateur » sont activés (`pa-settings` le signale) |
| Prise en charge média étendue pour les SaveData sur les applications mobiles Power Apps | `ExpandedSaveDataSupport` | `expandedsavedatasupport` | Activé | oui |
| Formules générées avec les commentaires par Copilot | `CopilotCommentFormulas` | `commentgeneratedformulasv2` | Activé | oui |
| Sélection de colonne explicite pour SharePoint Online | `SharePointSelects` | `sharepointselectsenabled` | Activé | oui |
| Activer la délégation pour UpdateIf et RemoveIf | `UpdateIfDelegation` | `enableupdateifdelegation` | Activé | oui |
| Activer le chargement des écrans inutilisés avec App.StartScreen | `OptimizeStartScreenLoad` | `optimizestartscreenpublishedappload` | Activé = true | oui |
| Propriétés du composant amélioré | `EnhancedComponentProperties` | `behaviorpropertyui` | Activé | non : Studio refuse de le désactiver tant qu'un composant en utilise |
| Types définis par l'utilisateur | `UserDefinedTypes` | `userdefinedtypes` | Activé = true | oui |

### Aperçu

| Libellé Studio | Nom YAML | Flag | État relevé | Vérifié |
|---|---|---|---|---|
| Conserver en mémoire les écrans visités récemment | `KeepRecentScreensLoaded` | `keeprecentscreensloaded` | Désactivé = false | oui |
| Modifier dans Copilot Studio | `EditInCopilotStudio` | `enableeditinmcs` | Activé | oui |
| Optimiser pour les appareils | `NativeMobileRendering` | `mobilenativerendering` | Désactivé | oui |
| Copilot pour les formules | `CopilotCreateFormula` | `enablecreateaformula` | Activé | oui |
| Changement de nom du contrôle proactif | `ProactiveControlRename` | `proactivecontrolrename` | Activé | oui |

### Expérimental

| Libellé Studio | Nom YAML | Flag | État relevé | Vérifié |
|---|---|---|---|---|
| Optimiser l'apparence de l'incorporation | `EmbeddingUx` | `enableappembeddingux` | Désactivé | oui |
| Transmettre des erreurs à Azure Application Insights | `AppInsightsErrorTracing` | `appinsightserrortracing` | Désactivé | oui |
| Activer le suivi de corrélation d'Azure Application Insights | `AppInsightsCorrelationTracing` | `appinstrumentationcorrelationtracing` | Désactivé | oui |
| Scanneur de codes-barres web | `WebBarcodeScanner` | `webbarcodescanner` | Désactivé | oui |
| Relations un-à-plusieurs et plusieurs-à-plusieurs de l'étendue d'enregistrement | `RowScopeRelationships` | `enablerowscopeonetonexpand` | Désactivé | oui |
| Amélioration de la navigation au clavier du canevas | `ImprovedKeyboardNavigation` | `improvedtabstopbehavior` | Désactivé | oui |
| Fonction PDF | `PdfFunction` | `pdffunction` | Désactivé | oui |
| Validation intelligente de l'adresse e-mail | `SmartEmailValidation` | `smartemaildatacard` | Désactivé | oui |
| Synchronisation hors connexion plus rapide | `FasterOfflineSync` | `offlineprofilegenerationemitscolumns` | Désactivé | oui |

### Mis hors service

Fonctionnalités « bientôt remplacées ou supprimées ». Les libellés « Désactiver… » sont inversés par rapport à l'indicateur.

| Libellé Studio | Nom YAML | Flag | État relevé | Vérifié |
|---|---|---|---|---|
| Exporter et importer les composants | `ExportImportComponents` | `exportimportcomponents2` | Activé | oui |
| Activer le connecteur amélioré de Microsoft SQL Server | `ExperimentalSqlConnector` | `useexperimentalsqlconnector`, **inversé malgré le libellé** | Désactivé = true | oui |
| Désactiver l'accès aux actions Microsoft Dataverse | `DataverseActions` | `dataverseactionsenabled` (inversé) | Désactivé | oui |
| Désactiver la sélection de colonnes explicites | `ExplicitColumnSelection` | `projectionmapping` (inversé) | Désactivé | oui |
| Désactiver la gestion des erreurs au niveau des formules | `ErrorHandling` | `errorhandling` (inversé) | Désactivé = true | oui |
| Désactiver le chargement retardé | `DelayLoadScreens` | `delayloadscreens` (inversé) | Désactivé = true | oui |
| Désactiver la règle OnStart non bloquante | `NonBlockingOnStart` | `usenonblockingonstartrule` (inversé) | Désactivé = true | oui |
| Désactiver l'optimisation du niveau de performance pour les contrôles masqués | `DelayControlRendering` | `delaycontrolrendering` (inversé) | Désactivé | oui |
| Désactiver l'index d'onglet simplifié | `SimplifiedTabIndex` | `zeroalltabindexes` (inversé) | Désactivé | oui |
| Désactiver la pré-extraction au niveau des formules | `FormulaDataPrefetch` | `formuladataprefetch` (inversé) | Désactivé | oui |
| Désactiver le nouveau format de date du connecteur Microsoft Excel Online Business | `ExcelOnlineBusinessV2` | `enableexcelonlinebusinessv2connector` (inversé) | Désactivé | oui |
| Désactivez SaveData, LoadData et ClearData sur le lecteur web. | `SaveLoadClearDataOnWeb` | `enablesaveloadcleardataonweb` (inversé) | Désactivé | oui |
| Activer la sélection améliorée du contrôle de table de données et la propriété Value | `DataTableV2` | `datatablev2control` | Désactivé | oui |

### Indicateurs absents de l'écran

Présents dans `AppPreviewFlagsMap` sans libellé dans Studio : pilotés par Studio ou retirés de l'interface. Réglables par la section `Flags` de `settings.yaml` (nom de clé brut), à ses risques : `powerfxv1` (Power Fx 1.0, change la sémantique de certaines formules), `powerfxdecimal`, `reservedkeywords`, `classiccontrols`, `showclassicthemes`, `herocontrols`, `fluentv9controls`, `onegrid`, `usedisplaynamemetadata`, `useguiddatatypes`, `nativecdsexperimental`, `useexperimentalcdsconnector`, `useenforcesavedatalimits`, `blockmovingcontrol`, `dynamicschema`, `aibuilderserviceenrollment`, `optimizedforteamsmeeting`, `externalmessage`, `enableonstartnavigate`, `copyandmerge`, `allowmultiplescreensincanvaspages`, `enablecomponentscopeoldbehavior`, `enablecomponentnamemaps`, `rtlsupport`, `rtlinstudiopreview`, `cdsdataformatting`, `enablerpawarecomponentdependency`, `packagemodernruntime`, `enablecopilotcontrol`, `disablem365copilot`, `showm365copilot`, `enablecopilotanswercontrol`, `disableruntimepolicies`, `enablelegacybarcodescanner`, `disablebehaviorreturntypecheck`, `enablecanvasappruntimecopilot`, `adaptivepaging`, `loadcomponentdefinitionsondemand`, `tabledoesntwraprecords`, `consistentreturnschemafortabularfunctions`, `supportcolumnnamesasidentifiers`, `isemptyrequirestableargument`, `primaryoutputpropertycoerciondeprecated`, `enablepcfmoderndatasets`.

## Assistance

Rien d'enregistré dans l'app : environnement, « Version de création » (3.26102.13), ID de session, liens.

## Valeurs calculées par Studio

À ne pas gérer : `ControlCount`, `BindingErrorCount`, `ParserErrorCount`, `AnalysisLoadTime`, `DeserializationLoadTime`, `Id`, `FileID`, `ManualOfflineProfileId` (null ou `""`), et `Header.json` `LastSavedDateTimeUTC`.

## Comportements de Studio à connaître

- Certaines bascules (variables d'environnement, App.OnStart, co-écriture, gestion des erreurs, types définis par l'utilisateur) ouvrent « Enregistrer et actualiser » : l'app est enregistrée et rechargée.
- Studio garde les réglages écrits hors Studio (`pp apps sync`, `pp push`) : vérifié sur 28 réglages, après un vrai enregistrement dans Studio.
- Publier sans rien modifier ne réenregistre pas l'app (Enregistrer reste grisé) : la version importée par pac est publiée telle quelle.
- Studio refuse certaines bascules tant qu'une autre option est active : « Nouveau moteur d'analyse » (voir plus haut), « Propriétés du composant amélioré » tant qu'un composant en utilise.
