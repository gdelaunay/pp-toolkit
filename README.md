# pp-tooling

Outillage commun pour développer des solutions Power Platform en local : une CLI `pp` autour de `pac`, des validateurs statiques et un référentiel (schémas officiels, doc, pièges).

Ce repo est **l'outil**, pas un projet. À terme, il sera ajouté comme sous-module `.pp/` dans chaque repo de solution. En attendant, il sert aussi de projet de test : `pp.config.json`, `solutions/` et `apps/` y sont ignorés par Git.

## Structure

```
cli/                    # point d'entrée `pp` + une commande par fichier (cli/commands/)
core/                   # briques communes : projet, appel à pac, solution, parcours de fichiers
components/             # un module par type de composant (canvas-app, plus tard flows, PCF…)
validators/             # un dossier par validateur + le lanceur commun (index.mjs)
reference/
  schemas/              # schémas officiels (pa.schema.yaml v3.0)
  docs/                 # savoir Power Platform : pac, pièges constatés, conventions
```

**Projet** = dossier qui contient un `pp.config.json` (voir `pp.config.example.json`). `pp` le cherche en remontant depuis le dossier courant, ou le prend dans `--root`. L'outil ne suppose donc rien sur son propre emplacement.

```json
{
  "solution": "MaSolution",
  "environments": { "dev": "https://<org>.crm<N>.dynamics.com/" },
  "checkerGeo": "France"
}
```

## Commandes

`node cli/pp.mjs <commande> [--env dev] [--solution X] [--file f] [--root dir]`

| Commande | Effet |
|---|---|
| `status` | Profil pac, projet, solution et environnement ciblés |
| `pull` | `solution clone` la première fois, `sync` ensuite, puis le traitement propre à chaque composant (canvas : `unpack` vers `apps/<nom>/`) |
| `validate [chemins…]` | Lance tous les validateurs sur le projet, sur les chemins donnés, ou sur le composant de `--file` |
| `pack` | `validate`, puis le traitement de chaque composant (canvas : `pack` du YAML), puis `solution pack` vers `out/<solution>.zip`. Avec `--file`, ne traite que le composant qui contient ce fichier |
| `push` | `pack`, puis import et publish sur `--env` |
| `check` | `pack`, puis Solution Checker (résultats dans `out/checker`) |
| `maker` | Ouvre le maker portal sur l'environnement |

Dans Zed, `.zed/tasks.json` expose ces commandes sous forme de tasks `PP: …` (`alt-shift-t` puis « PP », `alt-t` pour relancer la dernière). `.zed/settings.json` associe le schéma pa.yaml aux fichiers `*.pa.yaml` : le schéma n'étant pas dans le catalogue SchemaStore, Zed ne le trouve pas tout seul.

Zed ne permet pas d'ajouter des boutons à la barre d'outils. Le plus proche : un raccourci par task dans le `keymap.json` utilisateur :

```json
{
  "context": "Workspace",
  "bindings": {
    "alt-p alt-l": ["task::Spawn", { "task_name": "PP: Pull (env → local, décompresse les canvas)" }],
    "alt-p alt-p": ["task::Spawn", { "task_name": "PP: Push vers dev (pack + import + publish)" }]
  }
}
```

Mise en route : `npm install`, puis copier `pp.config.example.json` en `pp.config.json`.

## Étendre l'outil

### Ajouter un validateur

Créer `validators/<id>/index.mjs`. Le lanceur le découvre tout seul, sans rien modifier d'autre :

```js
export default {
  id: 'mon-validateur',
  description: 'Ce qu'il vérifie',
  match: (file) => file.endsWith('.pa.yaml'),    // fichiers qui le concernent
  run: async (files, { project }) => [            // liste de diagnostics
    { file, line: 12, col: 3, severity: 'error', rule: 'nom-regle', message: '…' },
  ],
};
```

Sortie commune : `fichier:ligne:col: error: message [validateur/règle]`. Elle est cliquable dans Zed et lisible en CI. Toute erreur bloque `pack`, `push` et `check`, contrairement aux avertissements.

Un validateur n'est pas forcément écrit en Node. Par exemple, le moteur Power Fx open source de Microsoft est en .NET : un validateur Power Fx serait alors un petit outil .NET lancé par un `index.mjs`, qui renvoie ses diagnostics en JSON. Le contrat ne change pas.

### Ajouter un type de composant

Un composant n'est nécessaire que s'il faut **transformer** des fichiers autour du pull/pack (la canvas : `.msapp` ↔ `.pa.yaml`). Les composants dont les sources sont déjà lisibles dans la solution (flows en JSON, tables en XML) n'ont besoin que de validateurs. Interface (tout est optionnel), voir `components/index.mjs` :

- `sourceOf(project, file)` : dossier source qui contient ce fichier (sert à `--file`)
- `afterPull(project)` : après le sync de la solution
- `beforePack(project, scope)` : avant le pack de la solution

## Pistes

- **Sous-module + `pp init`** : génère dans un repo de solution `.zed/`, `.gitignore` et `pp.config.json` (futur `templates/project/`).
- **Parseurs partagés** entre validateurs (Power Fx, expressions Power Automate), le jour où plusieurs validateurs en auront besoin.
- **Composants modèles** réutilisables (futur `templates/components/`).
- **Référentiel enrichi** avec la doc Microsoft, utilisable par les devs comme par l'IA.
