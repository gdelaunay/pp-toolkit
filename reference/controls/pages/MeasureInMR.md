# MeasureInMR

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| BoxDraw | Boolean |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| DisplayType | MeasureInMR.DisplayType : MSR_Icon, MSR_IconText, MSR_Text | `"IconText"` |  |
| EnableShadows | Boolean |  |  |
| Items | Table |  |  |
| ItemsBoxDraw | Text |  | Colonne booléenne dans la source de données Éléments qui spécifie les remplacements de dessin de boîte (vrai, faux ou non spécifié) pour chaque mesure prévue |
| ItemsLabels | Text |  | Colonne de chaîne de la source de données Éléments qui spécifie les étiquettes des mesures |
| ItemsMeasurementType | Text |  | Colonne de chaîne dans la source de données Éléments qui spécifie les remplacements de type de mesure (distance, zone, volume, forme libre ou non spécifié) pour chaque mesure prévue |
| MeasurementType | MeasureInMR.MeasurementType : Area, Distance, Freeform, Volume | `"Freeform"` |  |
| TabIndex | Number |  |  |
| Text | Text | `"Mesure en MR"` |  |
| Tooltip | Text |  |  |
| Units | MeasureInMR.Units : MSR_Centimeters, MSR_Feet, MSR_Inches, MSR_Meters | `"Meters"` |  |

## Événements

OnChange, OnMixedRealitySelect, OnSelect

## Apparence

BorderFillColor, BorderRadius, BorderStyle, BorderThickness, ContentLanguage, Disabled, DisabledBorderColor, DisabledContentColor, DisabledFillColor, FillColor, Font, FontSize, FontWeight, HoverBorderColor, HoverContentColor, HoverFillColor, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedContentColor, PressedFillColor, Strikethrough, TextAlignment, TextColor, Underline, VerticalAlign

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Measurements | Record | Détails de chaque mesure prise. |
| Photos | Record | Photos de la dernière session de réalité mixte |
| Selected | Record | Ensemble de mesures que l’utilisateur doit capturer |
| SelectedItems | Table | Ensemble de mesures que l’utilisateur doit capturer |
