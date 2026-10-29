# PenInput

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Input | Number | `7` |  |
| Mode | PenMode : Draw, Erase | `PenMode.Draw` |  |
| Reset | Boolean |  |  |
| ShowControls | Boolean | `true` | Afficher ou masquer les contrôles pour l’interaction avec l’élément visuel. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, Fill, Size

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Image | Image |  |
| RecognizedText | Text |  |
| Strokes | PenImage |  |
