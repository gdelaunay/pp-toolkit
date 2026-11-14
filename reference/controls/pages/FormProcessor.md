# FormProcessor

Famille : Réalité mixte et IA.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| DefaultImage | Text |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| ImageDisplayed | Boolean | `true` |
| ModelId | Text |  |
| ShowBoundingBoxes | Boolean | `true` |
| ShowConfidence | Boolean | `true` |
| ShowControls | Boolean | `true` |
| TabIndex | Number |  |
| Text | Text | `"Analyser"` |
| Tooltip | Text |  |

## Événements

OnChange

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, FillColor, FontColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| CheckboxesAndSignatures | Record |
| Fields | Record |
| OriginalImage | Text |
| Results | Record |
| ShouldReset | Boolean |
| Tables | Record |
