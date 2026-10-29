# LineChart

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| GridStyle | GridStyle : All, None, XOnly, YOnly | `GridStyle.All` |  |
| Items | Table | `LineChartSample` |  |
| Markers | Boolean | `true` | Afficher les marqueurs de données. |
| NumberOfSeries | Number | `1` | Nombre de séries à afficher sur le graphique. |
| ShowValues | Boolean |  | LineChart_ShowValues_Tooltip |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| XLabelAngle | Number | `60` | Angle du texte sur l’axe X. |
| YAxisMax | Number |  | Valeur maximale de l’axe Y (vertical). Si aucune valeur n’est spécifiée, s’adapte automatiquement en fonction des données. |
| YAxisMin | Number |  | Valeur minimale de l’axe Y (vertical). Si aucune valeur n’est spécifiée, s’adapte automatiquement en fonction des données. |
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
| SelectedItems | Table |  |
| SeriesLabels | Table |  |
