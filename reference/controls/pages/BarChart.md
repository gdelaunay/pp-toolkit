# BarChart

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| GridStyle | GridStyle : All, None, XOnly, YOnly | `GridStyle.XOnly` |  |
| Items | Table | `ColumnChartSample` |  |
| ItemsGap | Number |  | Espace horizontal entre les séries. |
| Markers | Boolean | `true` | Afficher les marqueurs de données. |
| MarkerSuffix | Text |  |  |
| MinimumBarWidth | Number | `25` | Largeur minimale des colonnes de graphique. |
| NumberOfSeries | Number | `1` | Nombre de séries à afficher sur le graphique. |
| SeriesAxisMax | Number |  | Valeur maximale de l’axe Y (en cas d’orientation verticale) ou de l’axe X (en cas d’orientation horizontale). Si aucune valeur n’est spécifiée, s’adapte automatiquement en fonction des données. |
| SeriesAxisMin | Number |  | Valeur minimale de l’axe Y (en cas d’orientation verticale) ou de l’axe X (en cas d’orientation horizontale). Si aucune valeur n’est spécifiée, s’adapte automatiquement en fonction des données. |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| XLabelAngle | Number | `60` | Angle du texte sur l’axe X. |
| YLabelAngle | Number |  | Angle du texte sur l’axe Y. |

## Événements

OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, Font, HoverBorderColor, ItemColorSet, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, Size

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Selected | Record |  |
| SelectedItems | Table |  |
| SeriesLabels | Table |  |
