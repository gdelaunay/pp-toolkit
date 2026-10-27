# Questions ouvertes : pp tables

Notées pendant le développement de la branche `feature/tables`. Pour chacune, le choix fait par défaut.

## Format YAML

1. **Tables existantes** : pour ajouter des colonnes à une table standard (ex. `account`), on écrit `LogicalName: account` au lieu de `SchemaName`. Seuls `Attributes` et `Keys` sont alors autorisés. Ça te va ?
-> Je comprend pas.
2. **Une table dans plusieurs fichiers** : interdit (erreur « Table déjà définie »), y compris pour une table existante complétée dans deux fichiers. À assouplir si tu veux découper par domaine.
-> non ça me parait OK.
3. **`AttributeType: MultiSelectPicklist`** : n'existe pas tel quel dans Dataverse (c'est `Virtual` + `AttributeTypeName`). Seule entorse aux valeurs de l'API, pour garder un seul champ de type.
-> Je comprend pas, ça a l'air OK.
4. **Libellés** : texte simple, dans la langue de base de l'organisation (1033 sur ton env de dev : les booléens ont donc Yes/No par défaut). Pas de multilingue pour l'instant.
-> OK on verra
5. **Lookup** : une seule cible (`Targets` limité à 1). Les lookups polymorphes ne sont pas gérés.
-> très bien. nique sa mère les lookup polymorphes.
6. **Nom des relations générées** : `<préfixe>_<table>_<colonne>_<cible>` (ex. `pptst_pptache_projet_ppprojet`). Le maker fait autrement ; `RelationshipSchemaName` permet de forcer.
-> c'est quoi le défaut du maker ? c'est pas bien ?
7. **Valeurs des options** : `<préfixe d'option> × 10000 + rang` (144950000, 144950001…), comme le maker. Ajouter une option au milieu d'une liste dans le YAML décalerait les valeurs : pas grave en création seule, à revoir si on gère les modifications.
-> ouai c'est un problème, il va falloir gérer ça en v1.2 pour poyvoir ajouter des options.
   *(v1.2 : options existantes reconnues par libellé ou par `Value`, nouvelle option à la prochaine valeur libre. Oui, le préfixe d'option est celui du publisher de la solution.)* d'ailleuyrs pourquoi y'a un putain de prefixe d'option ? on garde hein pour rester natif, mais j'aime pas ça. tu prend bien le prefix d'option du publisher ?
8. **Nom principal** : `PrimaryName` obligatoire, `RequiredLevel` par défaut `ApplicationRequired` (comme le maker).
-> oui 

## Outillage

9. **Profil pac lu dans son fichier** (`%LOCALAPPDATA%\Microsoft\PowerAppsCLI\authprofiles_v2.json`) : `pac auth who` prenait 31 s chez toi. Format non documenté, avec repli sur `pac auth who` s'il change.
-> OK
10. **Proxy d'entreprise** : Node rejetait le certificat (inspection TLS). Les certificats Windows sont maintenant ajoutés à ceux de Node, pour la Web API uniquement.
-> OK
11. **`pp init` et `tables/`** : `init` ne crée pas de dossier `tables/` ni n'y copie l'exemple. À ajouter ?
-> jsp voir conversation.
12. **`pp validate` / `pack`** valident aussi `tables/*.yaml` (et `templates/tables/exemple.yaml` dans ce repo). Une spec invalide bloque donc `pack` et `push`. Normal, ou à séparer ?
-> OUI pour l'instant

## À tester de ton côté

13. **Login à la volée** : je n'ai pas pu tester les propositions `pac auth create` et `az login` (il aurait fallu te déconnecter). À essayer avec `az logout` puis `pp tables`.
-> je testerais plus tard
14. **Tasks Zed** : `PP: Tables plan` et `PP: Tables apply` ajoutées, non lancées depuis Zed.
OK

## Environnement de dev

15. **Éléments de test laissés dans `PpTestPush`** (env Développement) : tables `pptst_ppprojet` (toutes les sortes de colonnes, clé `pptst_clecode`) et `pptst_pptache`, choix global `pptst_ppcategorie`, colonne `contact.pptst_ppsuivi`, lookup vers `account`. Je les supprime, ou tu veux les regarder d'abord ?
-> ok les garde t'inquiète.
