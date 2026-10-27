# pp-toolkit

CLI `pp` pour développer des solutions Power Platform en local : orchestration de `pac`, validation statique des sources et référentiel technique (schémas, doc `pac`).

## Prérequis

- Node.js 22+
- [Power Platform CLI](https://aka.ms/PowerAppsCLI) (`pac`)
- [Azure CLI](https://aka.ms/installazurecli) (`az`, connecté via `az login`) : création de tables uniquement

`pp init` vérifie leur présence.

## Installation

Dans le repo du projet de solution :

```
git submodule add https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit.git .pp
cd .pp && npm install && cd ..
node .pp/cli/pp.mjs init
```

`init` génère `pp.config.json` :

```json
{
  "solution": "MaSolution",
  "environments": { "dev": "https://<org>.crm<N>.dynamics.com/" },
  "checkerGeo": "France"
}
```

## Commandes

`node cli/pp.mjs <commande> [--env dev] [--solution X] [--file f] [--root dir] [--yes]`

| Commande | Effet |
|---|---|
| `init [dossier]` | Interactif : profil pac, environnement, solution existante ou nouvelle (`pac solution init`), puis écrit `pp.config.json`, `.gitignore` et `.zed/` et propose un `pull` |
| `status` | Profil pac, compte az, solution et environnement ciblés |
| `pull` | `clone` puis `sync` de la solution ; décompresse les canvas dans `apps/<nom>/` |
| `validate [chemins…]` | Lance les validateurs (tout le projet, chemins donnés ou composant de `--file`) |
| `pack` | `validate`, repack des canvas, puis `out/<solution>.zip`. `--file` limite au composant concerné |
| `push` | `pack`, puis import et publish sur `--env` |
| `check` | `pack`, puis Solution Checker (`out/checker`) |
| `tables [apply]` | Compare `tables/*.yaml` à l'environnement, puis (`apply`) crée tables, colonnes, choix, lookups et clés dans la solution. `--yes` sans confirmation |
| `maker` | Ouvre le maker portal sur l'environnement |

Toute erreur de validation bloque `pack`, `push`, `check` et `tables`.

Les commandes en ligne vérifient le profil pac et proposent `pac auth create` s'il manque ; `tables` fait de même pour `az login` (dans le tenant du profil pac).

## Tables Dataverse

Specs dans `tables/*.yaml`, au format de `reference/schemas/tables.schema.yaml` : noms de la Web API Dataverse, avec des raccourcis (libellés en texte, préfixe du publisher ajouté). Exemple complet : `templates/tables/exemple.yaml`. Conception : `docs/tables-dataverse.md`.

```
pp tables          # plan : ce qui serait créé (+) ou modifié (~), écarts avec l'existant
pp tables apply    # application dans l'environnement, rattachée à la solution, puis publication
pp pull            # ramène les tables dans solutions/
```

Le YAML est la source de vérité : on le modifie et on relance. Modifications non destructives seulement (libellés, longueurs, bornes, niveau requis, options ajoutées ou renommées) : jamais de changement de type ni de suppression, ces écarts sont seulement signalés. Une réduction de longueur ou de bornes est appliquée, avec un avertissement.

Règles d'écriture (pour un humain comme pour un LLM) :
- noms sans préfixe (`Projet`, pas `pptst_Projet`) ;
- `SchemaName` pour une table décrite dans le YAML, `LogicalName` pour compléter une table qui n'en vient pas (`account`, `contact`, table créée dans le maker) ;
- une référence (`Targets` d'un lookup, `GlobalOptionSet`, `KeyAttributes`) reprend le nom donné dans le YAML, ou le nom logique d'un élément existant (`account`) ;
- options d'un choix existant reconnues par leur libellé : pour en renommer une, donner sa `Value` (visible dans le maker) ;
- `pp tables` pour vérifier avant `pp tables apply`.

## Structure

```
cli/          point d'entrée et commandes
core/         config projet, appels pac, connexions, Web API Dataverse, solution, tables
components/   transformations par type de composant (canvas-app)
validators/   validateurs, découverts automatiquement
reference/    schémas pa.yaml v3.0 et tables, doc pac et pièges
templates/    fichiers copiés dans les projets, exemple de specs de tables
```

**Validateur** : `validators/<id>/index.mjs` exporte `{ id, description, match(file), run(files, ctx) }` et renvoie des diagnostics `{ file, line, col?, severity, message, rule? }`, affichés au format `fichier:ligne:col: error: message [id/règle]`.

**Composant** : nécessaire uniquement pour transformer des fichiers autour du pull/pack. Hooks optionnels : `sourceOf`, `afterPull`, `beforePack` (voir `components/index.mjs`).

## Zed

`.zed/tasks.json` expose les commandes en tasks `PP: …` (`alt-shift-t`). `.zed/settings.json` associe le schéma pa.yaml aux fichiers `*.pa.yaml` et le schéma des tables à `tables/*.yaml`.
