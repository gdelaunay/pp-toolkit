# Control ModernNumberInput
Part of the control family React.

Control creation keywords:
```yaml
Control: ModernNumberInput
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - Align: Enum
      Default: Align.Left
      Enum name: Align
      Enum values: Center, Justify, Left, Right
  - Appearance: Enum
      Default: Appearance.FilledDarker
      Enum name: Appearance
      Enum values: FilledDarker, FilledLighter, Outline
  - BasePaletteColor: Color
  - BorderColor: Color
  - BorderStyle: Enum
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
  - Color: Color
  - ContentLanguage: Text
      Default: ""
  - Default: Number
      Default: 0
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Fill: Color
  - Font: Enum
      Default: ""
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontWeight: Enum
      Default: FontWeight.Normal
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Height: Number
      Default: 64
  - HintText: Text
      Default: ""
  - Italic: Boolean
      Default: false
  - Max: Number
  - Min: Number
  - OnChange: Boolean
      Default: false
  - PaddingBottom: Number
  - PaddingLeft: Number
  - PaddingRight: Number
  - PaddingTop: Number
  - Precision: Enum
      Default: DecimalPrecision.Auto
      Enum name: DecimalPrecision
      Enum values: 0, 1, 2, 3, 4, 5, Auto
  - RadiusBottomLeft: Number
  - RadiusBottomRight: Number
  - RadiusTopLeft: Number
  - RadiusTopRight: Number
  - Size: Number
      Default: 24
  - Step: Number
      Default: 1
  - Strikethrough: Boolean
      Default: false
  - Underline: Boolean
      Default: false
  - ValidationState: Enum
      Default: ValidationState.None
      Enum name: ValidationState
      Enum values: Error, None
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
      Default: 64
  - LayoutMinWidth: Number
      Default: 560

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - Align: Enum
  - Appearance: Enum - Style visuel du contrôle.
  - BasePaletteColor: Color - Choisissez une palette de couleurs différente de celle du thème.
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - Height: Number - Hauteur de l’objet visuel.
  - HintText: Text - Texte de l’espace réservé affiché lorsque le contrôle est vide.
  - Italic: Boolean - Affichez le texte à l’aide du style de police italique
  - Max: Number - Valeur maximale
  - Min: Number - Valeur minimale
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - Precision: Enum - Nombre de décimales à afficher (Auto, 0-5).
  - RadiusBottomLeft: Number
  - RadiusBottomRight: Number
  - RadiusTopLeft: Number
  - RadiusTopRight: Number
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - Step: Number - Le montant à incrémenter ou décrémenter lors de l’utilisation des boutons de sélection.
  - Strikethrough: Boolean - Affichez le texte à l’aide du style de police barré
  - Underline: Boolean - Affichez le texte à l’aide du style de police souligné
  - ValidationState: Enum - État de validation du contrôle d’entrée. Permet d’indiquer des erreurs ou des avertissements à l’utilisateur.
  - Value: Number - Valeur numérique actuelle du contrôle. Se met à jour lorsque l’utilisateur modifie la valeur
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
