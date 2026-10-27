# Control ModernCard
Part of the control family React.

Control creation keywords:
```yaml
Control: ModernCard
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
  - BorderRadius: Number
      Default: 12
  - ContentLanguage: Text
      Default: ""
  - Description: Text
  - DescriptionColor: Color
  - DescriptionSize: Number
      Default: 12
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DropShadow: Enum
      Default: DropShadow.Regular
      Enum name: DropShadow
      Enum values: Bold, ExtraBold, Light, None, Regular, Semibold, Semilight
  - Fill: Color
  - HeaderImage: Image
      Default: SampleCardHeaderImage
  - HeaderImageAccessibleLabel: Text
  - Height: Number
      Default: 420
  - Image: Image
      Default: SampleCardImage
  - ImageAccessibleLabel: Text
  - ImagePlacement: Enum
      Default: ImagePlacement.BeforeHeader
      Enum name: ImagePlacement
      Enum values: AfterHeader, BeforeHeader
  - ImagePosition: Enum
      Default: ImagePosition.Fill
      Enum name: ImagePosition
      Enum values: Center, Fill, Fit, Stretch, Tile
  - ImageRatio: Number
  - LayoutDirection: Enum
      Default: LayoutDirection.Vertical
      Enum name: LayoutDirection
      Enum values: Horizontal, Vertical
  - OnSelect: Boolean
      Default: false
  - Subtitle: Text
      Default: "Subtitle"
  - SubtitleColor: Color
  - SubtitleSize: Number
      Default: 14
  - Title: Text
      Default: "Title"
  - TitleColor: Color
  - TitleSize: Number
      Default: 16
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 560
  - X: Number
      Default: 0
  - Y: Number
      Default: 0

Additional input properties if a child of a Vertical or Horizontal GroupContainer:
  - AlignInContainer: Enum
      Default: AlignInContainer.SetByContainer
      Enum name: AlignInContainer
      Enum values: Center, End, SetByContainer, Start, Stretch
  - FillPortions: Number
      Default: 0
  - LayoutMaxHeight: Number
      Default: 0
  - LayoutMaxWidth: Number
      Default: 0
  - LayoutMinHeight: Number
      Default: 420
  - LayoutMinWidth: Number
      Default: 560

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette utilisée par les lecteurs d’écran pour décrire la carte
  - BorderRadius: Number - Rayon des angles de la carte
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - Description: Text - Texte de description à afficher dans le corps de la carte
  - DescriptionColor: Color - Couleur du texte de description de la carte
  - DescriptionSize: Number - Taille du texte de description de la carte en pixels
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - DropShadow: Enum - Ajoute un effet d’ombre autour du contrôle
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - HeaderImage: Image - Image d’en-tête à afficher derrière la zone de titre de la carte
  - HeaderImageAccessibleLabel: Text - Texte de remplacement qui décrit l’image d’en-tête pour les lecteurs d’écran
  - Height: Number - Hauteur de l’objet visuel.
  - Image: Image - Image à afficher en haut de la carte
  - ImageAccessibleLabel: Text - Texte de remplacement qui décrit l’image pour les lecteurs d’écran
  - ImagePlacement: Enum - Placement d’une image dans la carte
  - ImagePosition: Enum - Style de l’image dans la carte
  - ImageRatio: Number - Proportion minimale de hauteur de carte (disposition verticale) ou de largeur (disposition horizontale) réservée à la zone d’image. Entrez une valeur comprise entre 0 et 1 ; par exemple, 0,5 réserve la moitié de la carte. Définissez la valeur 0 pour réduire entièrement la zone d’image. Laissez vide pour le dimensionnement automatique.
  - LayoutDirection: Enum - Direction
  - Subtitle: Text - Texte du sous-titre à afficher sous le titre
  - SubtitleColor: Color - Couleur du texte du sous-titre de la carte
  - SubtitleSize: Number - Taille du texte du sous-titre de la carte en pixels
  - Title: Text - Le texte principal du titre à afficher en haut de la carte
  - TitleColor: Color - Couleur du texte du titre de la carte
  - TitleSize: Number - Taille du texte du titre de la carte en pixels
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
