# ModernCard

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette utilisée par les lecteurs d’écran pour décrire la carte |
| Description | Text |  | Texte de description à afficher dans le corps de la carte |
| DescriptionSize | Number | `12` | Taille du texte de description de la carte en pixels |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| DropShadow | DropShadow : Bold, ExtraBold, Light, None, Regular, Semibold, Semilight | `DropShadow.Regular` | Ajoute un effet d’ombre autour du contrôle |
| HeaderImage | Image | `SampleCardHeaderImage` | Image d’en-tête à afficher derrière la zone de titre de la carte |
| HeaderImageAccessibleLabel | Text |  | Texte de remplacement qui décrit l’image d’en-tête pour les lecteurs d’écran |
| Image | Image | `SampleCardImage` | Image à afficher en haut de la carte |
| ImageAccessibleLabel | Text |  | Texte de remplacement qui décrit l’image pour les lecteurs d’écran |
| ImagePlacement | ImagePlacement : AfterHeader, BeforeHeader | `ImagePlacement.BeforeHeader` | Placement d’une image dans la carte |
| ImagePosition | ImagePosition : Center, Fill, Fit, Stretch, Tile | `ImagePosition.Fill` | Style de l’image dans la carte |
| ImageRatio | Number |  | Proportion minimale de hauteur de carte (disposition verticale) ou de largeur (disposition horizontale) réservée à la zone d’image. Entrez une valeur comprise entre 0 et 1 ; par exemple, 0,5 réserve la moitié de la carte. Définissez la valeur 0 pour réduire entièrement la zone d’image. Laissez vide pour le dimensionnement automatique. |
| LayoutDirection | LayoutDirection : Horizontal, Vertical | `LayoutDirection.Vertical` | Direction |
| Subtitle | Text | `"Subtitle"` | Texte du sous-titre à afficher sous le titre |
| SubtitleSize | Number | `14` | Taille du texte du sous-titre de la carte en pixels |
| Title | Text | `"Title"` | Le texte principal du titre à afficher en haut de la carte |
| TitleSize | Number | `16` | Taille du texte du titre de la carte en pixels |

## Événements

OnSelect

## Apparence

BorderRadius, ContentLanguage, DescriptionColor, Fill, SubtitleColor, TitleColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.
