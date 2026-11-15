# MeasureInMR

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| BoxDraw | Boolean |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| DisplayType | MeasureInMR.DisplayType : MSR_Icon, MSR_IconText, MSR_Text | `"IconText"` |
| EnableShadows | Boolean |  |
| Items | Table |  |
| ItemsBoxDraw | Text |  |
| ItemsLabels | Text |  |
| ItemsMeasurementType | Text |  |
| MeasurementType | MeasureInMR.MeasurementType : Area, Distance, Freeform, Volume | `"Freeform"` |
| TabIndex | Number |  |
| Text | Text | `"Mesure en MR"` |
| Tooltip | Text |  |
| Units | MeasureInMR.Units : MSR_Centimeters, MSR_Feet, MSR_Inches, MSR_Meters | `"Meters"` |

## Événements

OnChange, OnMixedRealitySelect, OnSelect

## Apparence

BorderFillColor, BorderRadius, BorderStyle, BorderThickness, ContentLanguage, Disabled, DisabledBorderColor, DisabledContentColor, DisabledFillColor, FillColor, Font, FontSize, FontWeight, HoverBorderColor, HoverContentColor, HoverFillColor, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedContentColor, PressedFillColor, Strikethrough, TextAlignment, TextColor, Underline, VerticalAlign

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| Measurements | Record |
| Photos | Record |
| Selected | Record |
| SelectedItems | Table |
