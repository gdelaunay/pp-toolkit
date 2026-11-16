# Vues et formulaires (`pp views`, `pp forms`)

Décrire en YAML les vues publiques et les formulaires principaux des tables, et les appliquer à l'environnement de dev, dans la solution du projet.

Le YAML **garantit la présence** de ses éléments, il ne possède pas la vue ou le formulaire : le XML de l'environnement est relu puis patché, jamais régénéré. Ce qui a été fait dans le maker (contrôle PCF, réglages d'un champ, en-tête, onglets en plus) est gardé.

## Utilisation

```
pp views                  # plan : vues à créer (+), modifier (~), dont on retire des colonnes (-)
pp views push             # views/*.yaml → environnement, dans la solution, puis publication
pp forms                  # même chose pour forms/*.yaml
pp forms push --destructive   # aligne aussi sur le YAML : retire ce qui n'y est pas
pp views pull             # environnement → YAML, pour les vues déjà dans le YAML
pp views pull PpProjet    # liste les vues de la table (✓ : déjà dans le YAML)
pp views pull PpProjet "Projets actifs"   # ajoute cette vue au YAML
pp pull                   # ramène les vues et formulaires (XML) dans solutions/
```

`--yes` sans confirmation (obligatoire hors terminal).

## Format

Un fichier par table dans `views/` et dans `forms/` (fichiers en `_` validés mais ignorés). Exemples : `templates/views/exemple.yaml` et `templates/forms/exemple.yaml`, copiés par `pp init` en `_exemple.yaml`. Schémas : `reference/schemas/views.schema.yaml` et `forms.schema.yaml` (validateur `views-forms-schema`).

```yaml
# views/projet.yaml
Table: PpProjet                    # nom sans préfixe (table du YAML) ou nom logique (account)
Views:
  - Name: Projets actifs           # vue publique, reconnue par son nom
    Columns: [Nom, Client, { Name: createdon, Width: 125 }]   # largeur par défaut : 150
    Order: [{ Column: createdon, Descending: true }, Nom]
    Filter:
      - { Column: statecode, Value: 0 }                   # Operator : eq par défaut
      - { Column: statuscode, Operator: in, Value: [1, 2] }
```

```yaml
# forms/projet.yaml
Table: PpProjet
Forms:
  - Name: Information              # formulaire principal, reconnu par son nom
    Tabs:
      - Name: general              # onglet reconnu par son nom, sinon par son libellé
        Label: Général             # texte ou { fr: …, en: … } (défaut : Name)
        Sections:
          - Name: infos
            Label: Informations
            Columns: [Nom, Client, ownerid]
```

Colonnes : nom sans préfixe ou nom logique, comme dans `tables/*.yaml`. Une colonne introuvable dans l'environnement bloque le plan.

## Push

| Élément | Absent de l'environnement | Présent | Absent du YAML |
|---|---|---|---|
| Vue, formulaire | créé | complété (lignes suivantes) | ignoré : jamais supprimé, même avec `--destructive` (vues système, formulaires d'origine) |
| Colonne de vue | ajoutée en fin de vue | gardée, largeur mise à jour si donnée | signalée, retirée avec `--destructive` |
| Tri, filtre | écrits | remplacés s'ils sont dans le YAML, gardés sinon | gardés |
| Onglet, section | ajouté en fin | libellé mis à jour si `Label` est donné | signalé, retiré avec `--destructive` |
| Champ | ajouté en fin de section | cellule laissée telle quelle (contrôle, réglages) | signalé, retiré avec `--destructive` |

- Un champ déjà placé dans une autre section reste où il est (avertissement) ; `--destructive` déplace sa cellule telle quelle, contrôle PCF compris.
- Champ ajouté : libellé de la colonne, contrôle de son type repris d'un formulaire de la table, sinon contrôle standard. Image : pas de contrôle standard connu ; tant qu'aucun formulaire de la table n'en contient, une colonne image bloque le plan. La placer une fois dans le maker, son contrôle est ensuite repris.
- Une vue ou un formulaire existant hors de la solution y est ajouté ; une table ajoutée avec tous ses sous-composants les couvre déjà.
- Les tables touchées sont publiées à la fin (`PublishXml`).

## Pull : environnement → YAML

Récupère dans le YAML ce qui a été modifié dans le maker. Seuls les vues et formulaires **déjà dans le YAML** sont relus : ajouter une table à la solution avec tous ses composants n'ajoute rien. Pour en ajouter un, le nommer (`pp forms pull <table> <nom…>`), dans le fichier de la table ou dans un nouveau fichier `<table>.yaml`.

- Fichiers modifiés sur place, propriété par propriété (`Columns`, `Order`, `Filter` ; `Tabs`) : une propriété équivalente à l'environnement n'est pas réécrite, les commentaires hors propriétés modifiées sont gardés.
- Noms de colonnes : celui déjà écrit, sinon sans préfixe pour celles du publisher, nom logique pour les autres. Noms d'onglets et de sections : ceux du YAML quand l'élément y est reconnu (nom, sinon libellé).
- Largeur écrite seulement si elle diffère de 150 ; `Label` seulement s'il diffère de `Name`.
- Ignoré, avec un avertissement : colonnes de tables liées, sous-grilles et autres éléments sans colonne, champ placé deux fois (gardé à sa première place). Un filtre imbriqué ou en OU est laissé tel quel dans le YAML.
- Vue ou formulaire du YAML absent de l'environnement : retiré, après confirmation (il peut aussi avoir été ajouté au YAML sans `push`). `--yes` pour s'en passer, obligatoire hors terminal.

## Périmètre

- Fait : vues publiques (colonnes de la table, tri, filtre en ET, opérateurs à liste de valeurs), formulaires principaux (onglets à une colonne, sections, champs de tous types, image après une première fois dans le maker), libellés multilingues, mode destructif sur leur contenu.
- Hors périmètre : colonnes de tables liées, filtres imbriqués ou en OU, sous-grilles, en-tête et pied de page, formulaires rapides et cartes.

Code : `core/views-forms.mjs`, `core/views-forms-pull.mjs`, `cli/commands/views.mjs` (commun aux deux commandes).
