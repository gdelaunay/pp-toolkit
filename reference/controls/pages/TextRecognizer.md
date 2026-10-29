# TextRecognizer

Famille : Réalité mixte et IA.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| DefaultImage | Text |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| ImageDisplayed | Boolean | `true` |  |
| ShowBoundingBoxes | Boolean | `true` |  |
| ShowControls | Boolean | `true` |  |
| TabIndex | Number |  |  |
| Text | Text | `"+ Nouvelle image"` |  |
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
| FullText | Text | Propriété contenant le texte complet extrait du document. |
| OriginalImage | Text | Image d'origine du contrôle de reconnaissance de texte |
| Results | Record | Propriété contenant les lignes de texte extraites après une numérisation d'image. |
| Selected | Record | Propriété contenant le texte, le cadre englobant et le numéro de page de la zone sélectionnée. |
| ShouldReset | Boolean |  |
