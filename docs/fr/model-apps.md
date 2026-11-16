# Apps model-driven (`pp mda`)

Décrire en YAML des apps model-driven basiques (navigation, tables, vues et formulaires proposés) et les appliquer à l'environnement de dev, dans la solution du projet.

Le **sitemap est généré** depuis le YAML et remplacé à chaque push. Le reste de l'app (autres composants, réglages faits dans le maker) est gardé.

## Utilisation

```
pp mda                    # plan : apps à créer (+), modifier (~), composants à retirer (-)
pp mda push               # mda/*.yaml → environnement, dans la solution, puis publication et validation de l'app
pp mda push --destructive # retire aussi de l'app les tables, vues et formulaires absents du YAML
```

`--yes` sans confirmation (obligatoire hors terminal).

## Format

Un fichier par app dans `mda/` (fichiers en `_` validés mais ignorés). Exemple : `templates/mda/exemple.yaml`, copié par `pp init` en `mda/_exemple.yaml`. Schéma : `reference/schemas/mda.schema.yaml` (validateur `mda-schema`).

```yaml
# mda/projets.yaml
Name: Gestion des projets          # nom affiché
UniqueName: GestionProjets         # sans préfixe : l'app est reconnue par ce nom, préfixé
Description: Suivi des projets     # facultatif
Navigation:                        # groupes du sitemap, dans l'ordre
  - Group: Projets                 # texte ou { fr: …, en: … }
    Tables:
      - Projet                     # toutes ses vues et tous ses formulaires
      - { Table: account, Views: [Comptes actifs], Forms: [Compte] }   # seulement ceux-là
```

Tables : nom sans préfixe ou nom logique, comme dans `tables/*.yaml`. Vues publiques et formulaires principaux : par leur nom, à créer d'abord avec `pp views push` / `pp forms push`. Un élément introuvable bloque le plan.

## Push

| Élément | Absent de l'environnement | Présent | Absent du YAML |
|---|---|---|---|
| App | créée (icône par défaut, Interface unifiée) | nom et description mis à jour | ignorée : jamais supprimée |
| Sitemap | créé et rattaché | remplacé si ses groupes ou tables diffèrent | — |
| Table, vue, formulaire de l'app | ajouté | gardé | signalé, retiré avec `--destructive` |

- Sitemap : une zone, un groupe par entrée de `Navigation`, une sous-zone par table (libellé de la table).
- Une app ou un sitemap existant hors de la solution y est ajouté.
- Les composants sont enregistrés comme dans le designer (liste complète) : un composant d'un type non pris en charge (hors tables, vues, formulaires, graphiques, processus, sitemap) bloque le plan plutôt que d'être perdu.
- Après publication, les problèmes relevés par la validation de l'app (comme « Valider » dans le designer) sont affichés.

## Périmètre

- Fait : app, sitemap à une zone, tables, vues publiques et formulaires principaux proposés.
- Hors périmètre : plusieurs zones, liens URL et tableaux de bord dans le sitemap, rôles de sécurité de l'app, icône, `pull`.

Code : `core/model-apps.mjs`, `cli/commands/mda.mjs`.
