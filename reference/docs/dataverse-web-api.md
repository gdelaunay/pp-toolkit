# Web API Dataverse : métadonnées (pp tables)

Ce que `core/dataverse.mjs`, `core/tables.mjs` et `core/tables-pull.mjs` utilisent, et comment ça a été vérifié.

## Source et méthode

- Écrit à partir de la connaissance de l'API (doc Microsoft « Use the Web API with table definitions »), **sans relecture de la doc en ligne**.
- Noms de propriétés et valeurs d'énumérations **vérifiés dans le `$metadata`** de l'environnement (contrat officiel de l'API, ~7 Mo d'EDMX) :
  ```powershell
  $t = az account get-access-token --resource https://<org>.crm12.dynamics.com --query accessToken -o tsv
  Invoke-WebRequest "https://<org>.crm12.dynamics.com/api/data/v9.2/`$metadata" -Headers @{Authorization="Bearer $t"} -OutFile metadata.xml
  ```
  Chercher `<EntityType Name="StringAttributeMetadata"`, `<EnumType Name="CascadeType"`, etc.
- Comportement **vérifié par des créations réelles** dans `PpTestPush` (env Développement) : tous les types de colonnes, choix local et global, lookups, clé, colonne sur `contact`, puis relecture des métadonnées créées et `pp pull`.
- v1.2, **vérifié de même** : modifications de table, de colonnes (dont nom principal et colonne de `contact`), de choix global ; ajout, renommage et couleur d'options ; libellé Oui ; colonnes fichier, image et formule (texte, entier, décimal, booléen, date) ; puis `plan` vide.
- v1.3, **vérifié de même** : pull après des modifications faites par l'API comme dans le maker (colonne renommée et allongée, colonne ajoutée et supprimée, option ajoutée, option globale renommée), génération de la spec d'une table, création d'une table complétée dans la foulée, puis `plan` et `pull` vides. Libellés multilingues testés avec une seule langue installée (1033) : comparaison et refus d'une langue non installée, pas de vrai libellé en deux langues.

## Authentification

- Jeton : `az account get-access-token --resource <origine de l'env> --tenant <tenant du profil pac>`.
- Tenant sans abonnement Azure (cas courant en Power Platform) : `az login --allow-no-subscriptions`, sinon az n'enregistre aucun compte.
- Proxy d'entreprise : ajouter les certificats système à Node (`tls.setDefaultCACertificates`), sinon `SELF_SIGNED_CERT_IN_CHAIN`.

## Requêtes utilisées

Base : `https://<org>/api/data/v9.2/`. En-tête `MSCRM.SolutionUniqueName: <solution>` sur chaque création : le composant est ajouté à la solution.

| Besoin | Requête |
|---|---|
| Préfixes du publisher | `GET solutions?$filter=uniquename eq 'X'&$expand=publisherid($select=customizationprefix,customizationoptionvalueprefix)` |
| Langue de base | `GET organizations?$select=languagecode` |
| Langues installées | `GET RetrieveProvisionedLanguages()` |
| Table existante + colonnes + clés + lookups | `GET EntityDefinitions(LogicalName='x')?$select=...&$expand=Attributes($select=LogicalName,SchemaName,AttributeTypeName,IsCustomAttribute,AttributeOf),Keys(...),ManyToOneRelationships(...)` (404 si absente) |
| Détail des colonnes d'un type | `GET EntityDefinitions(LogicalName='x')/Attributes/Microsoft.Dynamics.CRM.StringAttributeMetadata` (`$expand=OptionSet` pour les choix et booléens) |
| Choix global existant | `GET GlobalOptionSetDefinitions(Name='x')` |
| Créer un choix global | `POST GlobalOptionSetDefinitions` (`OptionSetMetadata`, `IsGlobal: true`) |
| Créer une table | `POST EntityDefinitions` (`EntityMetadata` avec `Attributes: [colonne nom principal, IsPrimaryName: true]`) |
| Créer une colonne | `POST EntityDefinitions(LogicalName='x')/Attributes` (`@odata.type` = `Microsoft.Dynamics.CRM.<Type>AttributeMetadata`) |
| Créer un lookup | `POST RelationshipDefinitions` (`OneToManyRelationshipMetadata` avec `Lookup`, `ReferencedEntity`, `ReferencingEntity`, `CascadeConfiguration`) |
| Créer une clé | `POST EntityDefinitions(LogicalName='x')/Keys` (`SchemaName`, `DisplayName`, `KeyAttributes`) |
| Modifier une table | `PUT EntityDefinitions(LogicalName='x')` : définition relue complète, propriétés changées |
| Modifier une colonne | `PUT EntityDefinitions(LogicalName='x')/Attributes(LogicalName='y')` : idem, avec `@odata.type` |
| Modifier un choix global | `PUT GlobalOptionSetDefinitions(<MetadataId>)` |
| Ajouter une option | `POST InsertOptionValue` (`OptionSetName`, ou `EntityLogicalName` + `AttributeLogicalName` ; `Value`, `Label`, `Color`, `SolutionUniqueName`) |
| Modifier une option | `POST UpdateOptionValue` (mêmes cibles, `Value`, `MergeLabels: true`) ; aussi pour Oui (1) / Non (0) d'un booléen |
| Publier | `POST PublishXml` avec `<importexportxml><entities>…</entities><optionsets>…</optionsets></importexportxml>` |

## Pièges constatés

- Libellés : `{ LocalizedLabels: [{ Label, LanguageCode }] }`, `@odata.type` inutile.
- Valeurs « managées » sous forme `{ Value: … }` : `RequiredLevel`, `IsAuditEnabled`, `FormatName`, `DateTimeBehavior`.
- Choix global lié à une colonne : `"GlobalOptionSet@odata.bind": "/GlobalOptionSetDefinitions(<MetadataId>)"`. Le MetadataId est relu juste avant.
- Money : crée aussi `<colonne>_base` (sans `AttributeOf`) ; `PrecisionSource` 0 = `Precision`, 2 = devise.
- Choix multiple : `AttributeType` vaut `Virtual`, le vrai type est dans `AttributeTypeName` (`MultiSelectPicklistType`).
- Clé alternative : l'index est construit en tâche de fond (`EntityKeyIndexStatus` : Pending, Active, Failed).
- Lookup vers une table standard : la table cible est ajoutée à la solution sans ses sous-composants (`rootcomponentbehavior` 1), comme pour une colonne ajoutée à `contact`.
- Modification : `PUT` remplace toute la définition (une propriété absente revient à son défaut) : on relit la définition complète, on change les propriétés voulues, on renvoie le tout, sans `OptionSet` ni `GlobalOptionSet` développés. En-tête `MSCRM.MergeLabels: true` pour garder les libellés des autres langues.
- Colonne formule : `SourceType: 3` sans `FormulaDefinition` est accepté (texte, entier, décimal, booléen, date) ; `IsValidForCreate` vaut alors false.
- Colonne image : crée aussi `<colonne>id` (sans `AttributeOf`).
- Création d'une table : `MaxLength` (850) et `RequiredLevel` (None) du nom principal ignorés, `HasNotes: true` ignoré ; corrigés par un `PUT` juste après.
- Défauts réels : `IsAuditEnabled` true sur une colonne, false sur une table, un lookup ou une colonne formule ; colonne formule texte à 4000 de long ; image : `CanStoreFullImage` false, la première image devient `IsPrimaryImage`.
- Colonne image : elle a elle-même `AttributeOf` (vers `<colonne>id`), à l'inverse des autres colonnes liées (`_timestamp`, `_url`).
- Cascade `Merge` : forcée à `Cascade` vers certaines tables (`account`), gardée vers une table personnalisée.
- Durées observées : 1 à 2 s par colonne (24 s pour une colonne fichier), 8 à 30 s par table ou relation, ~1 s par option, 1 à 11 s par modification.
