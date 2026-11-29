# Consignes pour les agents

## Documentation en deux langues

- La doc française fait référence : `README.md`, `CHANGELOG.md`, `docs/fr/`. L'anglais en est la traduction : `README.en.md`, `CHANGELOG.en.md`, `docs/en/`, mêmes noms de fichiers.
- **Toute modification d'une page française se reporte dans sa traduction, dans le même commit** : mêmes sections, mêmes tableaux, mêmes liens. Une page ajoutée, déplacée ou supprimée l'est des deux côtés (et dans les tableaux des deux README).
- Les ancres changent avec la langue (`#règles` → `#rules`) : un lien vers une section anglaise vise le titre anglais. Entre `README.md` et `README.en.md`, `CHANGELOG.md` et `CHANGELOG.en.md` : liens absolus (URL du dépôt).
- Reste en français seulement : `ROADMAP.md`. Les messages relevés dans Studio, Dataverse ou `pac` restent en français dans la doc anglaise : c'est ce qu'affiche l'outil.
- Règles de contenu : une information, une maison ; état courant, pas l'historique.

## Messages et fichiers livrés

- Messages du CLI, des validateurs et du moteur Power Fx en français (texte de référence, clé) et en anglais (`i18n/en.json`) : un texte ajouté ou changé passe par ``tr`…` `` (`core/i18n.mjs`) ou `T($"…")` (`engine/fx/I18n.cs`), puis `node scripts/i18n-test.mjs --write` et sa traduction dans `en.json`. `npm test` (et la CI) vérifie que tout est traduit.
- Fichiers copiés par `pp init` et `pp apps new` (`templates/`, `.zed/`) : toute modification se reporte dans la variante `.en` (`exemple.en.yaml`, `tasks.en.json`).

## Code

- `pac` vide les dossiers qu'il écrit : tout nouveau fichier posé par le toolkit dans `apps/<App>/` s'ajoute à la liste sauvegardée et remise au pull (`core/solution.mjs`, `components/canvas-app.mjs`), sinon il disparaît (`tests/` est gardé en entier).
- Version épinglée de `Pp.Canvas` (`engine/fx/PpFx.csproj`) : un bump se propage à trois endroits — `npm run build:engine` (contentFiles du catalogue dans `engine/fx/dist/`), `node scripts/sync-catalog.mjs` (copie `app-screen.json`) et le seuil de `scripts/catalog-sync-test.mjs` ; le cache de fixtures se renouvelle seul (version dérivée du csproj).
- `pac` et `az` sont des `.cmd` sur Windows, lancés par `cmd.exe` : tout programme lancé par le shell passe par `spawnCli` (`core/shell.mjs`), qui échappe les arguments.
