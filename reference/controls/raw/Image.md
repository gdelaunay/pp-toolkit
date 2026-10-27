# Control Image
Part of the control family Classic.

Control creation keywords:
```yaml
Control: Image
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - ApplyEXIFOrientation: Boolean
      Default: true
  - AutoDisableOnSelect: Boolean
      Default: true
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - CalculateOriginalDimensions: Boolean
      Default: false
  - ContentLanguage: Text
      Default: ""
  - DisabledBorderColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledFill: Color
      Default: RGBA(244, 244, 244, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Fill: Color
      Default: RGBA(0, 0, 0, 0)
  - FlipHorizontal: Boolean
      Default: false
  - FlipVertical: Boolean
      Default: false
  - FocusedBorderColor: Color
      Default: Self.BorderColor
  - FocusedBorderThickness: Number
      Default: 2
  - Height: Number
      Default: 320
  - HoverBorderColor: Color
      Default: ColorFade(Self.BorderColor, 20%)
  - HoverFill: Color
      Default: ColorFade(Self.Fill, 20%)
  - Image: Image
      Default: SampleImage
  - ImagePosition: Enum
      Default: ImagePosition.Fit
      Enum name: ImagePosition
      Enum values: Center, Fill, Fit, Stretch, Tile
  - ImageRotation: Enum
      Default: ImageRotation.None
      Enum name: ImageRotation
      Enum values: None, Rotate180, Rotate270, Rotate90
  - OnSelect: Boolean
      Default: false
  - PaddingBottom: Number
      Default: 0
  - PaddingLeft: Number
      Default: 0
  - PaddingRight: Number
      Default: 0
  - PaddingTop: Number
      Default: 0
  - PressedBorderColor: Color
      Default: ColorFade(Self.BorderColor, -20%)
  - PressedFill: Color
      Default: ColorFade(Self.Fill, -20%)
  - RadiusBottomLeft: Number
      Default: 0
  - RadiusBottomRight: Number
      Default: 0
  - RadiusTopLeft: Number
      Default: 0
  - RadiusTopRight: Number
      Default: 0
  - TabIndex: Number
      Default: -1
  - Tooltip: Text
      Default: ""
  - Transparency: Number
      Default: 0
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 320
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
      Default: 320
  - LayoutMinWidth: Number
      Default: 320

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - AutoDisableOnSelect: Boolean - Désactiver le contrôle quand ÀLaSélection est en cours.
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisabledBorderColor: Color - Couleur de la bordure lorsque l’élément visuel est désactivé.
  - DisabledFill: Color - Couleur de remplissage lorsque l’élément visuel est désactivé.
  - DisplayedHeight: Number
  - DisplayedWidth: Number
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - EXIFOrientation: Number
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - Height: Number - Hauteur de l’objet visuel.
  - HoverBorderColor: Color - Couleur de bordure lors du passage sur l’élément visuel.
  - HoverFill: Color - Couleur de remplissage au pointage sur un élément visuel.
  - Image: Image - Fichier image ou URL à afficher.
  - ImagePosition: Enum - Modifier le mode d’affichage de l’image dans l’élément visuel.
  - ImageRotation: Enum - Pivotez cette image dans le sens horaire ou antihoraire.
  - OffsetX: Number
  - OffsetY: Number
  - OriginalHeight: Number
  - OriginalWidth: Number
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - PressedBorderColor: Color - Couleur de bordure lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedFill: Color - Couleur de remplissage lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - RadiusBottomLeft: Number
  - RadiusBottomRight: Number
  - RadiusTopLeft: Number
  - RadiusTopRight: Number
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Transparency: Number - Transparence de l’image.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
