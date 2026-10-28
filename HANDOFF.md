# Passation : réglages des canvas apps

Chantier de la roadmap, section « Réglages des canvas apps ». À supprimer une fois le chantier fini (le contenu durable va dans `docs/canvas.md` et `reference/`).

## Objectif

1. **Référence** `reference/app-settings` : chaque réglage, avec libellé Studio, catégorie (Paramètres > Général, Affichage, Mises à jour : nouveau, préversion, expérimental, retiré), défaut, effet.
2. **`apps/<App>/settings.yaml`**, sur le modèle de `datasources.yaml` : réglages en noms lisibles, appliqués au `.msapr` par `pp apps sync`. Validation (ex. `ScaleToFit` activé alors que l'app utilise des conteneurs responsive).
3. **Réglages du modèle** `templates/apps/canvas/` : un `settings.yaml` par défaut appliqué par `pp apps new`.

## Ce qu'on sait

**Où sont les réglages.** Presque tous dans `msapp/Properties.json` du `.msapr` (zip ; lecture et écriture : `core/zip.mjs`, `readZipEntry` / `writeZipEntry`) :
- `AppPreviewFlagsMap` : 84 indicateurs booléens, les « Mises à jour » de Studio (`powerfxv1`, `classiccontrols`, `userdefinedtypes`, `errorhandling`, `delayloadscreens`, `enableonstartnavigate`, `fluentv9controls`…). Identiques sur les 3 apps de dev-gd (même version de Studio, 3.26102.13).
- Affichage : `DocumentLayoutWidth`, `DocumentLayoutHeight`, `DocumentLayoutOrientation`, `DocumentLayoutScaleToFit` (`true` par défaut), `DocumentLayoutMaintainAspectRatio`, `DocumentLayoutLockOrientation`, `ShowStatusBar`, `DocumentAppType` (`DesktopOrTablet` / `Phone`).
- Données : `DefaultConnectedDataSourceMaxGetRowsCount` (limite de délégation, 500 par défaut).
- Valeurs calculées par Studio, à ne pas gérer : `ControlCount`, `BindingErrorCount`, `ParserErrorCount`, `AnalysisLoadTime`, `DeserializationLoadTime`, `Id`, `FileID`.

Ailleurs :
- `msapp/Controls/1.json` (l'App) : règles `MinScreenHeight`, `MinScreenWidth`, `SizeBreakpoints` (dépendent du format). Ce sont des propriétés de l'App, elles apparaissent peut-être aussi dans `App.pa.yaml` si on les modifie : à vérifier.
- `msapp/Resources/PublishInfo.json` : nom, couleur et icône de l'app.
- Solution, `CanvasApps/<nom>.meta.xml` : `Tags` (JSON : `primaryDeviceWidth`, `primaryDeviceHeight`, `primaryFormFactor`, `showStatusBar`…), `BackgroundColor`.

**Acquis par `pp apps new`** (`cli/commands/apps.mjs`, `FORMATS`) : Studio a gardé les valeurs écrites dans `Properties.json` (identifiant, format téléphone) à l'ouverture, à l'enregistrement et à la publication. Écrire `Properties.json` hors Studio fonctionne donc, comme pour `DataSources.json` (`core/canvas-datasources.mjs`).

**Pistes pour le modèle** (à trancher avec Goulwen) : `ScaleToFit` à `false` (indispensable au responsive), délégation à 2000, contrôles modernes, `powerfxv1` (change la sémantique de certaines formules : à étudier).

## Méthode : relevé par allers-retours Studio

Comme pour les sources de données : pour chaque réglage, le changer dans Studio, enregistrer, **publier** (l'export de la solution prend la version publiée), `pp pull`, puis comparer `Properties.json` (et `Controls/1.json`, `PublishInfo.json`, `meta.xml`, `App.pa.yaml`) avec la version d'avant. Par lots : plusieurs réglages par aller-retour, un relevé des libellés Studio par Goulwen (captures des écrans Paramètres).

App de test : « Essai Nouvelle App » (`pptst_essainouvelleapp_a6cb1`, dev-gd, solution PpTestPush), avec le composant `cmpCompteur`. Son `.msapr` publié actuel sert de point de départ du diff.

## Démarrage proposé

Premier lot à demander à Goulwen sur « Essai Nouvelle App » (onglet Studio rafraîchi avant) :
1. Paramètres > Affichage : décocher « Mettre à l'échelle », « Verrouiller les proportions » ; cocher « Verrouiller l'orientation ».
2. Paramètres > Général : limite de lignes des requêtes non délégables à 2000.
3. Paramètres > Mises à jour : basculer 2 ou 3 options, en notant leur libellé exact (captures des écrans Paramètres bienvenues).
4. Enregistrer, publier ; puis `pp pull` et diff : chaque libellé Studio relié à sa clé, début de `reference/app-settings`.

## Pièges

- **`compile_canvas` écrit dans la session de coédition**, même en cas d'erreur : après des tests d'erreurs, relancer `compile_canvas` sur les sources propres (ou ne pas enregistrer dans Studio).
- Une app ouverte dans Studio bloque l'import de la solution (`AppLeaseConflict`) : fermer les onglets avant `pp push`.
- Après `pp push` d'un `.msapr` modifié, pac exige d'ouvrir l'app dans Studio, de l'enregistrer et de la publier, puis `pp pull`.
- `pp pull` dézippe le `.msapr` tel quel : `settings.yaml` devra être conservé par `afterPull` (`components/canvas-app.mjs`), comme `datasources.yaml`.
- La session MCP `canvas-authoring` expire (HTTP 401 « Invalid session state ») : `connect` à nouveau avec `login_hint`.
