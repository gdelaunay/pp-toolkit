# FormProcessor

Famille : Réalité mixte et IA.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| DefaultImage | Text |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| ImageDisplayed | Boolean | `true` |  |
| ModelId | Text |  |  |
| ShowBoundingBoxes | Boolean | `true` |  |
| ShowConfidence | Boolean | `true` |  |
| ShowControls | Boolean | `true` |  |
| TabIndex | Number |  |  |
| Text | Text | `"Analyser"` |  |
| Tooltip | Text |  |  |

## Événements

OnChange

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, FillColor, FontColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| CheckboxesAndSignatures | Record | Propriété contenant les cases à cocher et les signatures extraites après une analyse de formulaire. |
| Fields | Record | Propriété contenant les champs extraits après une analyse de formulaire. |
| OriginalImage | Text | Image d’origine du contrôle de processeur de formulaire |
| Results | Record | Propriété contenant les champs et les tables de contenu extraites après une numérisation d’image. |
| ShouldReset | Boolean |  |
| Tables | Record | Propriété contenant les tables extraites après une analyse de formulaire. |
