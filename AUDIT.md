# Audit avant publication : pp-toolkit 0.9.1

Audit du 15/11/2026, commit `5add560`. Tous les axes sont traités.

**État au 16/11/2026** : les lots 1 à 3 du plan d'action sont faits ; leurs items sont retirés de ce document. Il ne reste que les points reportés, à traiter plus tard.

## Résumé

1. Le projet est sain : 31 tests hors ligne passent, lint sans erreur, aucune vulnérabilité npm en production, aucun secret stocké.
2. Les trois bloquants relevés (injection de commande depuis `pp.config.json`, `.gitignore` écrasé par `pp init`, données de test perdues au `pp pull`) sont corrigés et testés.
3. Le compte pac du projet est dans `pp.local.json`, ignoré par Git : le travail à plusieurs sur un même dépôt est possible.
4. `pp push` demande confirmation avec l'URL visée ; hors de `dev`, `--yes` est refusé pour `pp push` et pour toute suppression.
5. Le moteur Power Fx est livré compilé (`engine/fx/dist/`, 2,9 Mo) : il suffit du runtime .NET 10. Paquet : 1,4 Mo compressé, 4,9 Mo décompressé.
6. `npm publish` refuse un arbre Git sale, un lint ou un test en échec. Un workflow de CI (Linux et Windows) est écrit.
7. Interface et doc en français et en anglais (`PP_LANG`, sinon langue du système).
8. Reste à faire : licence.
9. Non vérifié : tout ce qui demande un environnement réel, les OS autres que Windows, le détail du moteur C# (survolé).

## Méthode et limites

Lecture de `cli/`, `components/`, de l'infrastructure de `core/` et des parties qui écrivent ou suppriment ; survol du reste de `core/`, des validateurs et du moteur C# (`Program.cs` lu, le reste parcouru par recherche). `reference/` : poids et usage seulement. Rien n'a été lancé contre un environnement : pas de `pac` connecté, pas de jeton `az`, pas de test `--online`.

---

## Points reportés

- **Licence** : champ `license` absent de `package.json`, pas de fichier `LICENSE`. Les binaires tiers redistribués dans `engine/fx/dist/` (Power Fx, YamlDotNet, Microsoft.Bcl.AsyncInterfaces, tous sous MIT) sont cités dans `THIRD-PARTY-NOTICES.md` ; à revoir si les versions NuGet du moteur changent. Les fiches de connecteurs livrées (`reference/flows/connectors/`) sont dérivées des swaggers servis par l'API Power Apps, sans licence explicite : seule la description des opérations est gardée (noms, paramètres, champs), mais les connecteurs Microsoft ne sont pas dans le dépôt MIT `microsoft/PowerPlatformConnectors`.

---

## Pour assumer le projet

Ce qu'il faut avoir en tête pour le défendre et le maintenir.

1. **Le YAML n'est pas la source de vérité partout.** Pour les tables, « une propriété absente du YAML vaut son défaut » : le YAML décrit l'état complet. Pour les vues et formulaires, il ne fait que garantir la présence de ses éléments. Pour les canvas apps, une partie de la vérité est dans le `.msapr` binaire. Ces trois régimes cohabitent.
2. **`pac` vide les dossiers qu'il écrit.** Toute la mécanique de sauvegarde et de remise (`core/solution.mjs`, `components/canvas-app.mjs`) existe pour compenser. Tout nouveau fichier que le toolkit pose dans `apps/<App>/` doit être ajouté à cette liste, sinon il disparaît au pull suivant (`tests/` est gardé en entier).
3. **Le toolkit modifie l'état global du poste.** Chaque commande en ligne peut changer le profil pac actif de la machine (`core/auth.mjs`), et `pp connections link` change puis rétablit le compte `pa`. Deux projets de clients différents dans deux terminaux se marchent dessus.
4. **Trois dépendances reposent sur du non documenté** : le fichier `authprofiles_v2.json` de pac (repli prévu sur `pac auth who`), la détection d'erreur de pac par les lignes `Error:` malgré un code 0 (`core/pac.mjs`), et le format interne des `.msapr`. Une mise à jour de `pac` peut casser l'un des trois sans prévenir.
5. **`core/zip.mjs` est une implémentation maison.** Elle réécrit l'archive entière en mémoire et cherche les entrées par fin de chemin. Pas de zip64. Elle est testée, mais c'est toi qui la maintiens.
6. **La chaîne Windows passe par `cmd.exe`.** `pac` et `az` sont des `.cmd`, donc lancés par le shell avec un échappement fait main (`quote`, `core/shell.mjs`). Tout nouveau programme lancé par le shell doit passer par `spawnCli`.
7. **Le moteur C# est la partie la moins relue de cet audit** et la plus dense (3 600 lignes, membres internes de Power Fx via `Krafs.Publicizer`). Chaque montée de version de Power Fx peut casser la compilation ; `engine/fx/smoke-test.mjs` sert de canari, et le moteur livré compilé met l'utilisateur à l'abri. Ce qu'il sait et ne sait pas évaluer est décrit dans `docs/powerfx.md`.
8. **Le moteur livré est lié à ses sources par une empreinte** (`engine/fx/dist/sources.sha256`). Modifier un `.cs` sans recompiler déclenche une compilation au premier appel, qui demande le SDK ; `npm pack` et `npm publish` vérifient l'empreinte et recompilent si besoin avant d'emballer.
9. **`--destructive` est une seule option pour sept commandes** aux conséquences très différentes : retirer une vue d'une app, ou supprimer des colonnes et leurs données.
10. **`pp data pull` met des enregistrements de l'environnement dans le dépôt.** C'est voulu, mais c'est le seul endroit où des données de client peuvent entrer dans Git par le toolkit.
11. **Tout message affiché passe par `tr` (JS) ou `T` (C#)**, le texte français servant de clé dans `i18n/en.json`. Modifier un texte français change sa clé : `npm test` échoue tant que `node scripts/i18n-test.mjs --write` n'a pas été lancé et la traduction écrite. Les modèles livrés ont une variante `.en`, la doc existe dans `docs/fr/` et `docs/en/` : les deux sont à tenir à jour ensemble.
