# Questions ouvertes : pp tables

Notées pendant le développement de la branche `feature/tables`. Pour chacune, le choix fait par défaut.

## Format YAML

1. **Tables existantes** : pour ajouter des colonnes à une table standard (ex. `account`), on écrit `LogicalName: account` au lieu de `SchemaName`. Seuls `Attributes` et `Keys` sont alors autorisés. Ça te va ?
2. **Une table dans plusieurs fichiers** : interdit (erreur « Table déjà définie »), y compris pour une table existante complétée dans deux fichiers. À assouplir si tu veux découper par domaine.
3. **`AttributeType: MultiSelectPicklist`** : n'existe pas tel quel dans Dataverse (c'est `Virtual` + `AttributeTypeName`). Seule entorse aux valeurs de l'API, pour garder un seul champ de type.
4. **Libellés** : texte simple, dans la langue de base de l'organisation (1033 sur ton env de dev : les booléens ont donc Yes/No par défaut). Pas de multilingue pour l'instant.
5. **Lookup** : une seule cible (`Targets` limité à 1). Les lookups polymorphes ne sont pas gérés.
6. **Nom des relations générées** : `<préfixe>_<table>_<colonne>_<cible>` (ex. `pptst_pptache_projet_ppprojet`). Le maker fait autrement ; `RelationshipSchemaName` permet de forcer.
7. **Valeurs des options** : `<préfixe d'option> × 10000 + rang` (144950000, 144950001…), comme le maker. Ajouter une option au milieu d'une liste dans le YAML décalerait les valeurs : pas grave en création seule, à revoir si on gère les modifications.
8. **Nom principal** : `PrimaryName` obligatoire, `RequiredLevel` par défaut `ApplicationRequired` (comme le maker).

## Outillage

9. **Profil pac lu dans son fichier** (`%LOCALAPPDATA%\Microsoft\PowerAppsCLI\authprofiles_v2.json`) : `pac auth who` prenait 31 s chez toi. Format non documenté, avec repli sur `pac auth who` s'il change.
10. **Proxy d'entreprise** : Node rejetait le certificat (inspection TLS). Les certificats Windows sont maintenant ajoutés à ceux de Node, pour la Web API uniquement.
11. **`pp init` et `tables/`** : `init` ne crée pas de dossier `tables/` ni n'y copie l'exemple. À ajouter ?
12. **`pp validate` / `pack`** valident aussi `tables/*.yaml` (et `templates/tables/exemple.yaml` dans ce repo). Une spec invalide bloque donc `pack` et `push`. Normal, ou à séparer ?

## À tester de ton côté

13. **Login à la volée** : je n'ai pas pu tester les propositions `pac auth create` et `az login` (il aurait fallu te déconnecter). À essayer avec `az logout` puis `pp tables`.
14. **Tasks Zed** : `PP: Tables plan` et `PP: Tables apply` ajoutées, non lancées depuis Zed.

## Environnement de dev

15. **Éléments de test laissés dans `PpTestPush`** (env Développement) : tables `pptst_ppprojet` (toutes les sortes de colonnes, clé `pptst_clecode`) et `pptst_pptache`, choix global `pptst_ppcategorie`, colonne `contact.pptst_ppsuivi`, lookup vers `account`. Je les supprime, ou tu veux les regarder d'abord ?
