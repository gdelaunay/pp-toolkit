# Rating

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Number | `3` | Valeur d’évaluation par défaut. |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Max | Number | `5` | Valeur d’évaluation maximale. |
| Reset | Boolean |  |  |
| ShowValue | Boolean | `true` | Afficher ou masquer l’info-bulle de la valeur lors de l’interaction avec l’élément visuel. |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnChange, OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, Fill, FocusedBorderColor, FocusedBorderThickness, RatingFill

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Value | Number |  |
