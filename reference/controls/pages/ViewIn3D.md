# ViewIn3D

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AltText | Text | `"Exemple de cube d'objet 3D"` |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| Items | Table |  |
| MaxPins | Number | `1000` |
| ObjectDepth | Number |  |
| ObjectHeight | Number |  |
| ObjectWidth | Number |  |
| PinsX | Text |  |
| PinsY | Text |  |
| PinsZ | Text |  |
| ShowPins | Boolean | `true` |
| ShowReset | Boolean | `true` |
| Source | Text | `"https://raw.githubusercontent.com/microsoft/experimental-pcf-control-assets/master/default_cube.glb"` |
| TabIndex | Number |  |
| Tooltip | Text |  |
| Units | ViewIn3D.Units : 3DViewer_Centimeters, 3DViewer_Feet, 3DViewer_Inches, 3DViewer_Meters | `"Meters"` |

## Événements

OnChange, OnModelLoad, OnSelect

## Apparence

BackgroundFill, ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| Selected | Record |
| SelectedItems | Table |
