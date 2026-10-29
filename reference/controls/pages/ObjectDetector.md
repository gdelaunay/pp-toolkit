# ObjectDetector

Famille : Réalité mixte et IA.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| DefaultImage | Text |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| ImageDisplayed | Boolean | `true` |  |
| LabelFontSize | Number | `12` |  |
| LabelFontWeight | Text |  |  |
| LabelVisible | Boolean | `true` |  |
| ModelId | Text |  |  |
| ShowBoundingBoxes | Boolean | `true` |  |
| ShowControls | Boolean | `true` |  |
| TabIndex | Number |  |  |
| Text | Text | `"Détecter"` |  |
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
| GroupedResults | Record | Propriété contenant le nombre d'objets détectés triés par étiquette. |
| OriginalImage | Text | Image d’origine du contrôle de détection d’objets |
| Results | Record | Propriété contenant la liste exhaustive des valeurs extraites après une numérisation d'image. |
| ShouldReset | Boolean |  |
