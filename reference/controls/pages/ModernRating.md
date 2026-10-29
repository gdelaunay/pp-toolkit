# ModernRating

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Number | `3` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Icon | Text | `"Star"` |  |
| Max | Number | `5` |  |
| Step | RatingStep : Full, Half | `RatingStep.Full` |  |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnChange

## Apparence

Color, ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Value | Number | Valeur d’évaluation actuelle. |
