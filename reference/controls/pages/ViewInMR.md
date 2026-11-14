# ViewInMR

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AltText | Text |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| DisplayType | ViewInMR.DisplayType : ARV_Icon, ARV_IconText, ARV_Text | `"IconText"` |
| EnableMarkerDetection | Boolean |  |
| EnableOcclusion | Boolean | `true` |
| EnableShadows | Boolean | `true` |
| Items | Table |  |
| ItemsLabel | Text |  |
| ItemsObjectDepth | Text |  |
| ItemsObjectHeight | Text |  |
| ItemsObjectWidth | Text |  |
| ItemsSource | Text |  |
| ItemsThumbnail | Text |  |
| ObjectDepth | Number |  |
| ObjectHeight | Number |  |
| ObjectWidth | Number |  |
| Source | Text | `"https://raw.githubusercontent.com/microsoft/experimental-pcf-control-assets/master/default_cube.glb"` |
| TabIndex | Number |  |
| Text | Text | `"Afficher en MR"` |
| Tooltip | Text |  |
| Units | ViewInMR.Units : AR_Centimeters, AR_Feet, AR_Inches, AR_Meters | `"Meters"` |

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
| Photos | Record |
| Selected | Record |
| SelectedItems | Table |
