# Variables d'environnement (`pp variables`)

Une variable d'environnement a deux parties :

- la **définition** (nom, type, valeur par défaut), composant de la solution : elle est déployée avec elle ;
- la **valeur**, propre à un environnement : elle remplace le défaut.

Le toolkit sert au développement : `pp variables` gère les définitions et la valeur de l'environnement ciblé (dev). En recette et en prod, les valeurs sont fournies au déploiement par l'ALM Microsoft (pipelines, paramètres de déploiement).

La valeur reste hors de la solution : sinon celle de dev serait déployée partout. `pp variables` la crée hors solution, et l'en retire si elle y a été ajoutée (par le maker, par exemple).

## Utilisation

```
pp variables           # plan : variables et valeurs à créer (+), modifier (~), supprimer (-)
pp variables push      # variables.yaml → solution et valeurs dans l'environnement
pp variables pull      # variables de la solution et valeurs de l'environnement → variables.yaml
```

`--env` choisit l'environnement (défaut : dev). `--yes` sans confirmation, `--destructive` supprime aussi les variables de la solution absentes du YAML (préfixe du publisher uniquement) et les valeurs sans `Value`.

## Format

`pp init` crée `variables.yaml` depuis `templates/variables/exemple.yaml` : liste vide, exemples en commentaire.

```yaml
# variables.yaml
EnvironmentVariables:
  - Name: UrlApi                   # nom de schéma sans préfixe : pptst_UrlApi
    Type: String                   # String, Number, Boolean, JSON, Secret
    DisplayName: URL de l'API      # défaut : Name
    Description: Base des appels
    Default: https://api.exemple.fr
    Value: https://api-dev.exemple.fr
```

Schéma : `reference/schemas/variables.schema.yaml` (associé à `variables.yaml` dans Zed), vérifié par le validateur `variables-schema`. `Default` et `Value` suivent le type : nombre, booléen, objet ou texte pour JSON.

- Le type d'une variable existante ne change pas : en changer demande une nouvelle variable (autre nom).
- `Secret` : la valeur est la référence du secret Azure Key Vault (`/subscriptions/…/vaults/…/secrets/…`), jamais le secret.
- Le type source de données (site, liste SharePoint…) n'est pas géré.

## Périmètre

- Fait : définitions (création, mise à jour, suppression avec `--destructive`), valeur de l'environnement ciblé (hors solution), pull.
- Hors périmètre : changement du type d'une variable existante (nouvelle variable nécessaire), type source de données, valeurs des autres environnements (fournies par l'ALM au déploiement).
