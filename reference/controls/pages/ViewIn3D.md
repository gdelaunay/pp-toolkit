# ViewIn3D

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AltText | Text | `"Exemple de cube d'objet 3D"` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Items | Table |  |  |
| MaxPins | Number | `1000` |  |
| ObjectDepth | Number |  | Profondeur de l’objet 3D (axe Z) ; entrez 0 pour rétablir la dimension d’origine. |
| ObjectHeight | Number |  | Hauteur de l’objet 3D (axe Y) ; entrez 0 pour rétablir la dimension d’origine. |
| ObjectWidth | Number |  | Largeur de l’objet 3D (axe X) ; entrez 0 pour rétablir la dimension d’origine. |
| PinsX | Text |  | Emplacements d’épingle sur l’axe des X dans l’espace des coordonnées 3D |
| PinsY | Text |  | Emplacements d’épingle sur l’axe des Y dans l’espace des coordonnées 3D |
| PinsZ | Text |  | Emplacements d’épingle sur l’axe des Z dans l’espace des coordonnées 3D |
| ShowPins | Boolean | `true` | Active/désactive l’affichage des épingles sur le modèle 3D |
| ShowReset | Boolean | `true` | Active/désactive la visibilité du bouton Réinitialiser |
| Source | Text | `"https://raw.githubusercontent.com/microsoft/experimental-pcf-control-assets/master/default_cube.glb"` | Source du contenu qui pointe vers l’emplacement où le contenu 3D est hébergé |
| TabIndex | Number |  |  |
| Tooltip | Text |  |  |
| Units | ViewIn3D.Units : 3DViewer_Centimeters, 3DViewer_Feet, 3DViewer_Inches, 3DViewer_Meters | `"Meters"` |  |

## Événements

OnChange, OnModelLoad, OnSelect

## Apparence

BackgroundFill, ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Selected | Record | Source de données pour l’affichage des épingles sur le modèle 3D |
| SelectedItems | Table | Source de données pour l’affichage des épingles sur le modèle 3D |
