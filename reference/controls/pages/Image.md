# Image

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| ApplyEXIFOrientation | Boolean | `true` |  |
| AutoDisableOnSelect | Boolean | `true` | Désactiver le contrôle quand ÀLaSélection est en cours. |
| CalculateOriginalDimensions | Boolean |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| FlipHorizontal | Boolean |  |  |
| FlipVertical | Boolean |  |  |
| Image | Image | `SampleImage` | Fichier image ou URL à afficher. |
| ImagePosition | ImagePosition : Center, Fill, Fit, Stretch, Tile | `ImagePosition.Fit` | Modifier le mode d’affichage de l’image dans l’élément visuel. |
| ImageRotation | ImageRotation : None, Rotate180, Rotate270, Rotate90 | `ImageRotation.None` | Pivotez cette image dans le sens horaire ou antihoraire. |
| TabIndex | Number | `-1` | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |
| Transparency | Number |  | Transparence de l’image. |

## Événements

OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, DisabledBorderColor, DisabledFill, Fill, FocusedBorderColor, FocusedBorderThickness, HoverBorderColor, HoverFill, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedFill, RadiusBottomLeft, RadiusBottomRight, RadiusTopLeft, RadiusTopRight

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| DisplayedHeight | Number |  |
| DisplayedWidth | Number |  |
| EXIFOrientation | Number |  |
| OffsetX | Number |  |
| OffsetY | Number |  |
| OriginalHeight | Number |  |
| OriginalWidth | Number |  |
