# Passation : ajouter les tables Dataverse aux sources d'une canvas app

But : boucler le cycle **`tables/*.yaml` → `pp tables apply` → table ajoutée à l'app → formules validées hors ligne**, sans passer par Studio et en évitant les allers-retours avec publication (lents). Commande visée : `pp apps add-table <App> <table>`, ou un champ dans un fichier de l'app.

## Pourquoi c'est la bonne suite

`pa-formulas` (`docs/powerfx.md`) type les formules d'après `apps/<App>/*.msapr` → `References/DataSources.json`. Dès qu'une table y figure **en local**, la validation hors ligne la voit, avant tout push. Ajouter la source est donc d'abord une écriture dans ce fichier.

## Ce qui ne marche pas (vérifié le 28/10/2026)

- **MCP `canvas-authoring`** : aucun outil pour ajouter une source (`list_data_sources` et `get_data_source_schema` en lecture seule). Le schéma pa.yaml v3 (`reference/schemas/pa.schema.yaml`) décrit une section `DataSources` (`Type: Table`, `Parameters.TableLogicalName`), mais `compile_canvas` la refuse : `The top-level object kind 'DataSource' is not supported for the current action.`
- `pac canvas unpack` (layout SourceCode) n'écrit pas de section `DataSources` en YAML : les sources restent dans le `.msapr`.

## La voie : écrire l'entrée dans le `.msapr`

`apps/<App>/<App>.msapr` est un zip qui contient `msapp/References/DataSources.json` (lecture : `core/zip.mjs` ; écriture : à faire, sans dépendance de préférence). `pp pack` (`pac canvas pack`) le remet dans le `.msapp` de la solution, puis `pp push`.

### Format observé (Studio, TestComposants sur dev-gd, 3 tables : `Projets pp`, `Tâches pp`, `Contacts`)

Référence à garder : `validators/pa-formulas/fixtures/apps/Test/Test.msapr`, copie exacte du `.msapr` de l'app après ajout des tables dans Studio. Test d'or : générer les entrées d'une de ces tables et les comparer à celles-ci.

Pour une table, Studio ajoute dans `DataSources` :

1. **Une entrée `NativeCDSDataSourceInfo`** :
   ```json
   {
     "Name": "Tâches pp",                   // DisplayCollectionName : nom dans les formules
     "IsSampleData": false, "IsWritable": true,
     "Type": "NativeCDSDataSourceInfo",
     "DatasetName": "default.cds",          // Dataverse de l'environnement courant : pas de connexion à déclarer
     "EntitySetName": "pptst_pptaches",
     "LogicalName": "pptst_pptache",
     "PreferredName": "Tâches pp",
     "IsHidden": false,
     "CdsFCBContext": "{\"FileType\":true,\"ImageExternalStorage\":true}",
     "TableDefinition": "<chaîne JSON>",
     "NativeCDSDataSourceInfoNameMapping": { "<nom logique ou de navigation>": "<nom d'affichage>" }
   }
   ```
   `NativeCDSDataSourceInfoNameMapping` contient toutes les colonnes, lookups (nom de **navigation**, ex. `pptst_Projet`) et relations 1-N (ex. `pptst_pptache_projet_ppprojet` → « Tâches pp »). Les doublons de noms d'affichage y sont levés : « Notes (pptst_notes) », « Notes (pptst_ppprojet_Annotations) ».

2. **`TableDefinition`** : chaîne JSON dont chaque valeur est **encore une chaîne JSON**, réponse brute de la Web API (v9.0). Requêtes reconstituées d'après les `@odata.context` :

   | Clé | Requête |
   |---|---|
   | `TableName` | nom logique (texte simple) |
   | `EntityMetadata` | `EntityDefinitions(LogicalName='…')?$select=MetadataId,LogicalName,DisplayCollectionName,EntitySetName,Description,HasNotes,IsActivity,IsIntersect,IsManaged,TableType,IsPrivate,IsLogicalEntity,PrimaryIdAttribute,PrimaryNameAttribute,ObjectTypeCode,OwnershipType,Privileges,IsAvailableOffline,IsOfflineInMobileClient&$expand=Attributes,ManyToOneRelationships,OneToManyRelationships,ManyToManyRelationships` |
   | `PicklistOptionSetAttribute` | `EntityDefinitions('…')/Attributes/Microsoft.Dynamics.CRM.PicklistAttributeMetadata?$select=MetadataId,LogicalName,SchemaName,DisplayName&$expand=OptionSet` |
   | `MultiSelectPicklistOptionSetAttribute`, `StateOptionSetAttribute`, `StatusOptionSetAttribute`, `BooleanOptionSetAttribute`, `EntityNameOptionSetAttribute` | idem avec `MultiSelectPicklistAttributeMetadata`, `StateAttributeMetadata`, `StatusAttributeMetadata`, `BooleanAttributeMetadata`, `EntityNameAttributeMetadata` |
   | `Views` | `savedqueries?$select=savedqueryid,name,querytype&$filter=returnedtypecode eq '…'` (filtre à confirmer) |
   | `DefaultPublicView` | `savedqueries?$select=layoutxml&$filter=…` (vue publique par défaut, filtre à confirmer) |
   | `IconUrl` | chaîne vide pour une table personnalisée |
   | `Forms` | `systemforms?$select=name,formid&$filter=objecttypecode eq '…'` (à confirmer) |

   Le `@odata.context` contient l'URL de l'environnement : Studio ne semble pas s'en servir, mais il faut le reproduire tel quel.

3. **Une entrée `OptionSetInfo` par choix** (local, global, Oui/Non, statut) :
   ```json
   { "Type": "OptionSetInfo", "Name": "pptst_ppprojet_pptst_actif", "DatasetName": "default.cds",
     "DisplayName": "Actif (Projets pp)",            // nom dans les formules ; choix global : son nom d'affichage
     "RelatedEntityName": "Projets pp", "RelatedColumnInvariantName": "pptst_actif",
     "OptionSetInfoNameMapping": { "0": "No", "1": "Actif (oui)" },
     "OptionSetIsGlobal": false, "OptionSetIsBooleanValued": true,
     "OptionSetTypeKey": "BooleanType",              // PicklistType, MultiSelectPicklistType…
     "OptionSetReference": { "OptionSetReferenceItem0": { "OptionSetReferenceEntityName": "Projets pp", "OptionSetReferenceColumnName": "pptst_actif" } } }
   ```
   `Name` : `<table>_<colonne>` pour un choix local, nom du choix global sinon (`pptst_ppcategorie`). Un choix global utilisé par plusieurs tables : une seule entrée, plusieurs `OptionSetReferenceItemN` (à confirmer).

4. **Une entrée `ViewInfo`** : `{ "Type": "ViewInfo", "Name": "default.cds_<table>_views", "DisplayName": "<Table> (Affichages)", "RelatedEntityName": "<Table>", "ViewInfoNameMapping": { "<savedqueryid>": "<nom de la vue>" } }`. Le libellé « (Affichages) » suit la langue de Studio.

Contacts (table système) a ajouté 63 entrées `OptionSetInfo` : toutes les colonnes de choix, dont les Oui/Non.

## Plan proposé

1. **Générateur** (`core/canvas-datasources.mjs`) : nom logique → entrées ci-dessus, via `core/dataverse.mjs` (jeton az). Libellés dans la langue de l'utilisateur (`UserLocalizedLabel`).
2. **Test d'or** : régénérer `Projets pp`, `Tâches pp` et `Contacts` et comparer champ à champ avec `fixtures/apps/Test/Test.msapr`, en ignorant l'ordre, les `@odata.etag` et les dates de modification.
3. **Écriture du zip** : remplacer `References/DataSources.json` dans le `.msapr` (réécrire l'archive ; `core/zip.mjs` ne fait que lire).
4. **Commande** : `pp apps add-table <App> <table…>`, ou une liste déclarative (`apps/<App>/datasources.yaml` ou un champ de `pp.config.json`) synchronisée par `pp pack`. Le déclaratif colle mieux au reste du toolkit (`tables/*.yaml`).
5. **Validation en ligne, une fois** : `pp pack` puis `pp push` sur dev-gd (solution `PpTestPush`), ouvrir l'app dans Studio. Vérifier que la table apparaît, que les formules qui l'utilisent compilent (`compile_canvas` ou Studio) et que Studio ne réécrit pas l'entrée à l'ouverture (re-`pp pull` et diff).
6. **Rafraîchissement** : quand `pp tables apply` modifie une table déjà présente dans des apps, régénérer leurs entrées (sinon `pa-formulas` valide contre un schéma périmé). Studio, lui, rafraîchit à la demande (« Actualiser »).

## Risques, questions ouvertes

- Studio accepte-t-il une entrée générée hors Studio (hash, version de métadonnées, `CdsFCBContext`) ? Seule l'étape 5 le dira.
- Tables d'un autre environnement ou connecteurs (SharePoint…) : hors périmètre. Ils exigent une référence de connexion.
- Suppression d'une table de l'app : retirer ses entrées `OptionSetInfo` et `ViewInfo` (sauf choix globaux encore utilisés).

## Environnement

dev-gd uniquement (`https://dev-gd.crm12.dynamics.com/`), solution `PpTestPush`, profil pac n°2, `az login --allow-no-subscriptions --tenant goulwendelaunayoutlook.onmicrosoft.com`. App de test : TestComposants. On peut la modifier librement. Attention : plusieurs sessions de coédition peuvent être ouvertes, et `compile_canvas` écrit dans la session, même avec des erreurs.
