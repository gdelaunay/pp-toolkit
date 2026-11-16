# Références de connexion (`pp connections`)

Une **référence de connexion** est un composant de la solution qui désigne un connecteur (Outlook, SharePoint, Dataverse…). Les flows passent par elles pour tous leurs connecteurs. Les canvas apps ne s'en servent que pour les connexions partagées implicitement (SQL Server en authentification SQL…), pas pour Dataverse ni les connecteurs OAuth.

Une **connexion** porte les identifiants d'un compte pour un connecteur, dans un environnement. Chaque référence est liée à une connexion de l'environnement : sans elle, un flow importé ne s'active pas.

- Les références sont décrites dans `connections.yaml`, versionné : elles sont les mêmes dans tous les environnements.
- La liaison à une connexion n'est pas dans le YAML : elle dépend de l'environnement, qui fait foi. `pp connections` la lit, `pp connections link` l'écrit.

## Utilisation

```
pp connections                 # plan : références à créer (+), modifier (~), et état des liaisons
pp connections push            # connections.yaml → solution dans l'environnement
pp connections pull            # références de la solution → connections.yaml
pp connections link [ref…]     # lie les références à une connexion, existante ou créée
```

`--env` choisit l'environnement (défaut : dev). `--yes` sans confirmation, `--destructive` supprime aussi de l'environnement les références de la solution absentes du YAML (préfixe du publisher uniquement).

## Format

`pp init` crée `connections.yaml` depuis `templates/connections/exemple.yaml` : liste vide, exemples en commentaire.

```yaml
# connections.yaml
ConnectionReferences:
  - Name: Outlook                  # nom logique sans préfixe : pptst_outlook
    Connector: shared_office365
    DisplayName: Outlook (relances)  # défaut : Name
    Description: Mails de relance
  - Name: Dataverse
    Connector: shared_commondataserviceforapps
```

Schéma : `reference/schemas/connections.schema.yaml` (associé à `connections.yaml` dans Zed), vérifié par le validateur `connections-schema`. Nom du connecteur : celui de `pa connector list` ou de l'URL du connecteur dans le maker (`shared_…`).

Le connecteur d'une référence existante ne change pas : en changer demande une nouvelle référence (autre nom).

## Liaison

`pp connections link` parcourt les références du YAML non liées ou dont la connexion est en erreur (ou celles nommées), et propose pour chacune :

- une connexion existante de l'environnement pour ce connecteur ;
- une nouvelle connexion sous le compte pa actif ;
- une nouvelle connexion sous un autre compte (compte de service) : `pa auth login` l'ajoute, la connexion est créée sous ce compte, puis le compte actif est rétabli.

Les connexions sont lues et créées avec la CLI Power Apps (`pa`, dépendance npm du toolkit), connectée par `pa auth login`. Une création demande souvent une connexion dans le navigateur (OAuth).

Une connexion appartient au compte qui l'a créée. Pour activer un flow, son propriétaire doit posséder les connexions de ses références, ou en avoir le partage.

## Périmètre

- Fait : création, mise à jour et suppression (`--destructive`) des références, pull, liaison à une connexion existante ou créée avec `pa` (y compris sous un autre compte).
- Hors périmètre : changement du connecteur d'une référence existante (nouvelle référence nécessaire), gestion des connexions elles-mêmes (partage, suppression).
