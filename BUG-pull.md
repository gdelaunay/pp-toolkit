# Bug : `pp pull` vide la solution locale quand `pac solution sync` plante

## Constat

Le 31/10/2026, sur `PpTestPush` (env `dev`, pac 2.14.1), deux `pp pull` à la suite :

1. Le premier passe par `pac solution sync` (le dossier existe). pac plante, et `pp` affiche « pac a échoué (erreur ci-dessus, malgré un code de sortie 0) ». Après ça, `solutions/PpTestPush/src/` ne contient plus que `Workflows/` : `Other/Solution.xml`, `Entities/`, `CanvasApps/`… ont disparu.
2. Le second refait `sync`, qui plante à nouveau :
   ```
   Exception Type: bolt.version.SolutionXmlVersioningException
   FTL | bolt.Session :: SolutionFileNotFound
     à bolt.version.SolutionVersionUpdateProvider.GetSolutionUniqueName(String solutionXmlFilePath)
     à bolt.module.solution.verbs.SolutionSyncVerb.ExecuteAsync
   ```
   La suite échoue sur « Solution 'PpTestPush' introuvable en local : lance d'abord 'pull'. »

Contournement : `rm -rf solutions/PpTestPush` puis `pp pull`, qui fait alors un `pac solution clone` propre.

## Cause probable

- `pac solution sync` vide `src/` avant d'extraire. S'il plante en cours de route, l'arbre reste partiel (le premier plantage n'a pas été diagnostiqué : le log pac a été écrasé ensuite).
- `pullSolution` (`core/solution.mjs`) choisit `sync` dès que `paths.solution` existe, sans vérifier que `src/Other/Solution.xml` est là. Une solution à moitié vidée ne peut donc plus se réparer d'elle-même.

## Correctif proposé

Dans `pullSolution` :

1. Ne faire `sync` que si le dossier est sain (`Other/Solution.xml` présent, voir `solutionSrc`). Sinon, supprimer le dossier et faire un `clone`, en le signalant.
2. Optionnel : sauvegarder `src/` (copie dans `out/`) avant le `sync` et la restaurer si pac échoue. `solutions/` est ignoré par git : en mode POC, rien d'autre ne permet de revenir en arrière.

Pour reproduire le premier plantage : relancer `pp pull` sur une solution saine juste après un ajout de flow dans le maker, puis lire `%LOCALAPPDATA%\Microsoft\PowerAppsCLI\Microsoft.PowerApps.CLI.<version>\tools\logs\pac-log.txt`.
