# ViewShapeInMR

Famille : Réalité mixte et IA.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AltText | Text |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| DisplayType | ViewShapeInMR.DisplayType : SHP_Icon, SHP_IconText, SHP_Text | `"IconText"` |  |
| EnableMarkerDetection | Boolean |  |  |
| EnableOcclusion | Boolean | `true` |  |
| EnableShadows | Boolean | `true` |  |
| ShapeDepth | Number | `1` |  |
| ShapeHeight | Number | `1` |  |
| ShapeWidth | Number | `1` |  |
| TabIndex | Number |  |  |
| Text | Text | `"Placer un cube"` |  |
| Tooltip | Text |  |  |
| Units | ViewShapeInMR.Units : SHP_Centimeters, SHP_Feet, SHP_Inches, SHP_Meters | `"Meters"` |  |

## Événements

OnChange, OnMixedRealitySelect

## Apparence

BorderFillColor, BorderRadius, BorderStyle, BorderThickness, ContentLanguage, Disabled, DisabledBorderColor, DisabledContentColor, DisabledFillColor, FillColor, Font, FontSize, FontWeight, HoverBorderColor, HoverContentColor, HoverFillColor, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedContentColor, PressedFillColor, Strikethrough, TextAlignment, TextColor, Underline, VerticalAlign

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Photos | Record | Photos de la dernière session de réalité mixte |
