# ViewInMR

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AltText | Text |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| DisplayType | ViewInMR.DisplayType : ARV_Icon, ARV_IconText, ARV_Text | `"IconText"` |  |
| EnableMarkerDetection | Boolean |  |  |
| EnableOcclusion | Boolean | `true` |  |
| EnableShadows | Boolean | `true` |  |
| Items | Table |  |  |
| ItemsLabel | Text |  | Étiquette utilisée lors de l’affichage de la source dans une liste |
| ItemsObjectDepth | Text |  | Profondeur de l’objet à placer (axe Z) |
| ItemsObjectHeight | Text |  | Hauteur de l’objet à placer (axe Y) |
| ItemsObjectWidth | Text |  | Largeur de l’objet à placer (axe X) |
| ItemsSource | Text |  | Source de contenu (modèles ou images 3D) des éléments à afficher en réalité mixte |
| ItemsThumbnail | Text |  | Miniature affichée lors de l’affichage de la source dans une liste |
| ObjectDepth | Number |  |  |
| ObjectHeight | Number |  |  |
| ObjectWidth | Number |  |  |
| Source | Text | `"https://raw.githubusercontent.com/microsoft/experimental-pcf-control-assets/master/default_cube.glb"` | Source de contenu (.glb pour les objets 3D, .png ou .jpg pour les images 2D) des éléments à afficher dans la réalité mixte |
| TabIndex | Number |  |  |
| Text | Text | `"Afficher en MR"` |  |
| Tooltip | Text |  |  |
| Units | ViewInMR.Units : AR_Centimeters, AR_Feet, AR_Inches, AR_Meters | `"Meters"` |  |

## Événements

OnChange, OnMixedRealitySelect, OnSelect

## Apparence

BorderFillColor, BorderRadius, BorderStyle, BorderThickness, ContentLanguage, Disabled, DisabledBorderColor, DisabledContentColor, DisabledFillColor, FillColor, Font, FontSize, FontWeight, HoverBorderColor, HoverContentColor, HoverFillColor, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedContentColor, PressedFillColor, Strikethrough, TextAlignment, TextColor, Underline, VerticalAlign

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Photos | Record | Les photos de la dernière session de réalité mixte. |
| Selected | Record | Fournir plusieurs sources à placer dans la réalité mixte |
| SelectedItems | Table | Fournir plusieurs sources à placer dans la réalité mixte |
