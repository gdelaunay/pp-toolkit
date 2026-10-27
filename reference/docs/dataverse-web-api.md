# Web API Dataverse : métadonnées (pp tables)

Ce que `core/dataverse.mjs` et `core/tables.mjs` utilisent, et comment ça a été vérifié.

## Source et méthode

- Écrit à partir de la connaissance de l'API (doc Microsoft « Use the Web API with table definitions »), **sans relecture de la doc en ligne**.
- Noms de propriétés et valeurs d'énumérations **vérifiés dans le `$metadata`** de l'environnement (contrat officiel de l'API, ~7 Mo d'EDMX) :
  ```powershell
  $t = az account get-access-token --resource https://<org>.crm12.dynamics.com --query accessToken -o tsv
  Invoke-WebRequest "https://<org>.crm12.dynamics.com/api/data/v9.2/`$metadata" -Headers @{Authorization="Bearer $t"} -OutFile metadata.xml
  ```
  Chercher `<EntityType Name="StringAttributeMetadata"`, `<EnumType Name="CascadeType"`, etc.
- Comportement **vérifié par des créations réelles** dans `PpTestPush` (env Développement) : tous les types de colonnes, choix local et global, lookups, clé, colonne sur `contact`, puis relecture des métadonnées créées et `pp pull`.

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
| Table existante + colonnes + clés | `GET EntityDefinitions(LogicalName='x')?$expand=Attributes($select=LogicalName,AttributeTypeName,IsCustomAttribute,AttributeOf),Keys(...)` (404 si absente) |
| Choix global existant | `GET GlobalOptionSetDefinitions(Name='x')` |
| Créer un choix global | `POST GlobalOptionSetDefinitions` (`OptionSetMetadata`, `IsGlobal: true`) |
| Créer une table | `POST EntityDefinitions` (`EntityMetadata` avec `Attributes: [colonne nom principal, IsPrimaryName: true]`) |
| Créer une colonne | `POST EntityDefinitions(LogicalName='x')/Attributes` (`@odata.type` = `Microsoft.Dynamics.CRM.<Type>AttributeMetadata`) |
| Créer un lookup | `POST RelationshipDefinitions` (`OneToManyRelationshipMetadata` avec `Lookup`, `ReferencedEntity`, `ReferencingEntity`, `CascadeConfiguration`) |
| Créer une clé | `POST EntityDefinitions(LogicalName='x')/Keys` (`SchemaName`, `DisplayName`, `KeyAttributes`) |
| Publier | `POST PublishXml` avec `<importexportxml><entities>…</entities><optionsets>…</optionsets></importexportxml>` |

## Pièges constatés

- Libellés : `{ LocalizedLabels: [{ Label, LanguageCode }] }`, `@odata.type` inutile.
- Valeurs « managées » sous forme `{ Value: … }` : `RequiredLevel`, `IsAuditEnabled`, `FormatName`, `DateTimeBehavior`.
- Choix global lié à une colonne : `"GlobalOptionSet@odata.bind": "/GlobalOptionSetDefinitions(<MetadataId>)"`. Le MetadataId est relu juste avant.
- Money : crée aussi `<colonne>_base` (sans `AttributeOf`) ; `PrecisionSource` 0 = `Precision`, 2 = devise.
- Choix multiple : `AttributeType` vaut `Virtual`, le vrai type est dans `AttributeTypeName` (`MultiSelectPicklistType`).
- Clé alternative : l'index est construit en tâche de fond (`EntityKeyIndexStatus` : Pending, Active, Failed).
- Lookup vers une table standard : la table cible est ajoutée à la solution sans ses sous-composants (`rootcomponentbehavior` 1), comme pour une colonne ajoutée à `contact`.
- Durées observées : 1 à 2 s par colonne, 8 à 30 s par table ou relation.
