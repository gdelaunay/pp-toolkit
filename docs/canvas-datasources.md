# Tables Dataverse d'une canvas app, sans Studio

`apps/<App>/datasources.yaml` déclare les tables de l'app ; `pp apps sync` les écrit dans le `.msapr` (`References/DataSources.json`) comme Studio le ferait. `pa-formulas` les voit tout de suite, hors ligne ; `pp pack` / `pp push` les envoient.

```yaml
# apps/<App>/datasources.yaml
Tables:
  - pptst_ppprojet
  - contact
```

| Commande | Effet |
|---|---|
| `pp apps add-table <App> <table…>` | ajoute les tables à `datasources.yaml` (créé au besoin avec les tables déjà dans l'app), puis synchronise |
| `pp apps sync [App…]` | régénère toutes les tables déclarées ; tables de l'app absentes du fichier : retirées après confirmation (`--yes`) |
| `pp tables apply` | après publication, régénère les tables modifiées dans les apps qui les utilisent |
| `pp pull` | garde `datasources.yaml` (l'unpack vide le dossier de l'app) |

`pa-datasources` signale une table déclarée mais absente du `.msapr` (erreur : `pp pack` bloqué) et une table de l'app absente du fichier (avertissement).

## Format (`core/canvas-datasources.mjs`)

Relevé sur une app où Studio a ajouté trois tables : `validators/pa-formulas/fixtures/apps/Test/Test.msapr`. Test d'or en ligne : `node scripts/canvas-datasources-test.mjs` (identique au fixture, à l'ordre près des relations, que le serveur ne renvoie pas toujours dans le même ordre).

- **`NativeCDSDataSourceInfo`** : `TableDefinition` contient les réponses brutes de la Web API **v9.0**, conservées en texte. Les requêtes sont celles de Studio : métadonnées de la table, six types de choix, vues (`statecode eq 0`, types 0/1/2/64, sans `queryapi`), vue publique par défaut, formulaires.
- **`NativeCDSDataSourceInfoNameMapping`** : noms utilisables dans les formules.
  - Colonnes : les colonnes dérivées (`AttributeOf`) sont exclues, sauf l'image. Sont aussi exclues les colonnes illisibles et les identifiants d'adresse.
  - Recherches : nom de navigation. Une recherche polymorphe (propriétaire, client) devient `_<colonne>_value`.
  - Relations 1-N et N-N : libellé de l'autre table.
  - `{Attachments}` si la table a des notes. Libellés en double : suffixés « (clé) ».
  - Tables cibles exclues : tables privées et `activityparty`, `processstage`, `sla`, `slakpiinstance`, `socialactivity`, `socialprofile`.
- **`OptionSetInfo`** : une entrée par choix, `Name` = nom du jeu d'options. Un choix global partagé par plusieurs tables a une seule entrée, avec une référence par table.
- **`ViewInfo`** : suffixe « (Affichages) », libellé de Studio en français.

## Limites

- Les actions liées à une table (`WadlMetadata`, `ApiId`, `CdsActionInfo`, présents sur Contacts) ne sont pas générées : elles ne sont pas appelables depuis l'app tant que la table n'a pas été ajoutée par Studio.
- Dataverse de l'environnement courant uniquement (`default.cds`). Les connecteurs et les autres environnements exigent une référence de connexion.
