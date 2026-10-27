# Control ModernTextInput
Part of the control family React.

Control creation keywords:
```yaml
Control: ModernTextInput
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
      Default: ""
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
  - Color: Color
  - ContentLanguage: Text
      Default: ""
  - Default: Text
      Default: ""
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
  - Italic: Boolean
      Default: false
  - MaxLength: Number
  - OnChange: Boolean
      Default: false
  - PaddingBottom: Number
  - PaddingLeft: Number
  - PaddingRight: Number
  - PaddingTop: Number
  - Placeholder: Text
      Default: "Entrer du texte"
  - RadiusBottomLeft: Number
  - RadiusBottomRight: Number
  - RadiusTopLeft: Number
  - RadiusTopRight: Number
  - Required: Boolean
      Default: false
  - Size: Number
      Default: 24
  - Strikethrough: Boolean
      Default: false
  - TriggerOutput: Enum
      Default: TriggerOutput.Keypress
      Enum name: TriggerOutput
      Enum values: Delayed, FocusOut, Keypress
  - Type: Enum
      Default: TextInputType.SingleLine
      Enum name: TextInputType
      Enum values: Multiline, Password, Search, SingleLine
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
  - Italic: Boolean - Affichez le texte à l’aide du style de police italique
  - MaxLength: Number - Indique le nombre maximal de caractères autorisés.
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - Placeholder: Text - Texte affiché lorsque la zone de saisie est vide, donnant un indice à l’utilisateur sur ce qu’il doit saisir.
  - RadiusBottomLeft: Number
  - RadiusBottomRight: Number
  - RadiusTopLeft: Number
  - RadiusTopRight: Number
  - Required: Boolean - Indique si la valeur de la propriété de sortie principale du contrôle est requise.
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - Strikethrough: Boolean - Affichez le texte à l’aide du style de police barré
  - Text: Text - Le contenu textuel actuel du contrôle de saisie. Mises à jour au fur et à mesure que l’utilisateur tape.
  - TriggerOutput: Enum - Quand déclencher les mises à jour de la propriété de production principale (par exemple Text). Perte de focus : déclenche les mises à jour uniquement lorsque le contrôle d’entrée perd le focus. Différé : déclenche les mises à jour après un délai d’une demi-seconde. Utile pour retarder des opérations coûteuses jusqu’à ce que l’utilisateur ait terminé la saisie des données (par exemple pour filtrer lorsque l’entrée est utilisée dans d’autres formules). Appui sur une touche : déclenche les mises à jour immédiatement au fur et à mesure que l’utilisateur tape.
  - Type: Enum - Modifiez la manière dont la zone de texte d’entrée formate le texte.
  - Underline: Boolean - Affichez le texte à l’aide du style de police souligné
  - ValidationState: Enum - État de validation du contrôle d’entrée. Permet d’indiquer des erreurs ou des avertissements à l’utilisateur.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
