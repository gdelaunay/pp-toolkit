# Roadmap

## État actuel

- Cycle pull → validate → pack → push / check.
- Canvas apps : validation sans Studio, `pp apps new` / `add-table` / `sync`, index des contrôles ([docs/fr/canvas.md](docs/fr/canvas.md)).
- Bibliothèques de composants : `pp libraries new`, mise à jour des apps qui les importent ([docs/fr/canvas.md](docs/fr/canvas.md#bibliothèques-de-composants)).
- Tests Test Studio : `pp apps tests`, exécution locale `pp apps tests run`, connecteurs simulés ([docs/fr/tests.md](docs/fr/tests.md)) ; limites : [docs/fr/powerfx.md](docs/fr/powerfx.md#limites-de-lexécution). Runtime complet (serveur, recalcul, rendu) : dépôt `pp-runtimes`, moteur partagé [Pp.Canvas](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas).
- Tables Dataverse : `pp tables`, diagramme `pp tables erd` ([docs/fr/tables.md](docs/fr/tables.md)).
- Vues et formulaires : `pp views`, `pp forms`, dans les deux sens ([docs/fr/views-forms.md](docs/fr/views-forms.md)).
- Apps model-driven : `pp mda` ([docs/fr/model-apps.md](docs/fr/model-apps.md)).
- Données Dataverse : `pp data` ([docs/fr/data.md](docs/fr/data.md)).
- Références de connexion : `pp connections` ([docs/fr/connections.md](docs/fr/connections.md)).
- Variables d'environnement : `pp variables` ([docs/fr/variables.md](docs/fr/variables.md)).
- Flows Power Automate : `pp flows` (création, activation, fiches de connecteurs), validation du JSON et des opérations de connecteur ([docs/fr/flows.md](docs/fr/flows.md)).
- Projet : `pp init`, `pp status`.
- Projet de test local dans `sandbox/` (ignoré par Git), avec `pp --root sandbox`.

## Plugins .NET

- **`pp plugins`** : plugins simples (une classe, des étapes déclarées en YAML), build, enregistrement de l'assembly et des étapes dans la solution.

## Pistes

- **Référentiel enrichi** avec la doc Microsoft (`_upstream/canvas-apps/references/` : dépannage Layout, GridLayout, Power Fx, erreurs YamlSyntax), si un besoin se confirme.
- **Rôles de sécurité** : rôles et privilèges par table, déclarés en YAML, sur le modèle de `pp tables`.
- **Tables, logique** : règles métier.
- **Lint transverse** : références cassées entre modules (colonne supprimée de `tables/` mais utilisée dans une vue, un formulaire, une formule Power Fx ou un flow).
- **Templates de solution** : `pp init --template <nom>` démarre d'une base (table, MDA, canvas, flow).
- **Partage** : une commande pour partager tout ce qui est partageable de la solution (canvas apps, flows, connexions…) avec un utilisateur ou un groupe.
- **Déploiement** : lancer le pipeline Power Platform de la solution, ou au moins ouvrir sa page.
- **`pp docs`** : accès à la doc et aux références de l'installation npm (pages des modules, schémas, `reference/`) dans la langue courante : liste avec chemins, `pp docs <sujet>`, `pp docs --path`. Les modèles et `.zed/settings.json` (chemin absolu des schémas, cassé chez un collègue ou après changement de version de Node) y renverraient.
- **CI** : `pp validate` et `pp check` à chaque PR.
- **Flows, connecteurs custom** : fiches des connecteurs custom (swagger propre à l'environnement, aujourd'hui refusé), pour valider leurs opérations comme les autres.
- **Flows** : YAML d'écriture compilé vers le JSON (si le JSON s'avère pénible), `pp flows run --dry` sur des entrées fictives, complétion dans Zed.
- **Tests sur DataWorld** : exécuter `pp apps tests run` sur un environnement DataWorld local (`http://localhost:5555`, déjà appelé par `pp data`) au lieu de `tests/data`.
- **Fin du catalogue local** : demander à Pp.Canvas de livrer `app-screen.json` en contentFiles (comme `controls.json` depuis 0.1.3) ; le toolkit supprime alors `reference/controls/`, `scripts/sync-catalog.mjs`, la branche app-screen du garde-fou et l'endpoint `dumpCatalog` du moteur.
- **Relevés Studio dans la lib** : `ResettableControls` (44 contrôles), `SettableProperties` et les codes ignorés d'`AppChecker` sont des faits sur Studio et ses contrôles, relevés à l'époque du catalogue de 113. Les porter côté Pp.Canvas (avec re-relevé sur le catalogue courant, 118) supprimerait le mode de défaillance « le catalogue évolue, le relevé reste » ; en attendant, les contrôles non relevés sont traités comme hors catalogue.
- **Protocole `{ dir, tests }`** : faire énumérer les formules du modèle par le moteur plutôt que par le scan Node (supprime les branches d'absorption). Coût réel : la lib réécrit certaines formules (`Items.SeriesN` des graphiques en projection `AddColumns`), il faut alors un mapping des offsets du texte réécrit vers le YAML, ou renoncer à la précision de position sur ces cas.
- Lointain : `pp doc` (Markdown depuis `tables/*.yaml` et les apps), composants PCF, ressources web.
-- **`InternalsVisibleTo` à étendre à `pp-canvas-runtime`** (`src/PpCanvas.csproj`, l. 66-74) : l'exécutable hôte de
  pp-runtimes change de nom — il était `pp-canvas`, comme le dépôt et comme le paquet, il devient `pp-canvas-runtime`
  (fiche `FICHE-pp-canvas-runtime.md` dans pp-runtimes). Ouvre les internes aux **deux** noms pendant un cycle,
  commentaire à jour (il dit « l'exe pp-canvas ») ; rien d'autre ne bouge côté lib : le nom du paquet `Pp.Canvas` et le
  namespace `PpCanvas` restent. Puis `<Version>` 0.1.4, `dotnet test`, étiquette `v0.1.4`, publication sur le feed.
  L'ouverture `pp-canvas` se retire seulement quand pp-runtimes a basculé son `AssemblyName` et re-épinglé `[0.1.4]`.
