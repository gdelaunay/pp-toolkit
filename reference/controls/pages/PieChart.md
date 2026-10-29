# PieChart

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Explode | Number |  | Espace entre les secteurs d’un graphique en secteurs lors de l’interaction avec celui-ci. |
| ItemBorderThickness | Number | `2` |  |
| Items | Table | `PieChartSample` |  |
| LabelPosition | LabelPosition : Inside, Outside | `LabelPosition.Outside` |  |
| ShowLabels | Boolean | `true` |  |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |

## Événements

OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, Font, HoverBorderColor, ItemBorderColor, ItemColorSet, PressedBorderColor, Size

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Selected | Record |  |
| SeriesLabels | Table |  |
