# Control Classic/TextInput
Part of the control family Classic.

Control creation keywords:
```yaml
Control: Classic/TextInput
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
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 2
  - Clear: Boolean
      Default: false
  - Color: Color
      Default: RGBA(0, 0, 0, 1)
  - ContentLanguage: Text
      Default: ""
  - Default: Text
      Default: "Entrée de texte"
  - DelayOutput: Boolean
      Default: false
  - DisabledBorderColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledFill: Color
      Default: RGBA(244, 244, 244, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - EnableSpellCheck: Boolean
      Default: false
  - Fill: Color
      Default: RGBA(255, 255, 255, 1)
  - FocusedBorderColor: Color
      Default: Self.BorderColor
  - FocusedBorderThickness: Number
      Default: 4
  - Font: Enum
      Default: App.Theme.Font
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontWeight: Enum
      Default: FontWeight.Normal
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Format: Enum
      Default: TextFormat.Text
      Enum name: TextFormat
      Enum values: Number, Text
  - Height: Number
      Default: 70
  - HintText: Text
      Default: ""
  - HoverBorderColor: Color
      Default: App.Theme.Colors.Darker40
  - HoverColor: Color
      Default: RGBA(0, 0, 0, 1)
  - HoverFill: Color
      Default: App.Theme.Colors.Lighter70
  - Italic: Boolean
      Default: false
  - LineHeight: Number
      Default: 1.2
  - MaxLength: Number
  - Mode: Enum
      Default: TextMode.SingleLine
      Enum name: TextMode
      Enum values: MultiLine, Password, SingleLine
  - OnChange: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - PaddingBottom: Number
      Default: 5
  - PaddingLeft: Number
      Default: 12
  - PaddingRight: Number
      Default: 5
  - PaddingTop: Number
      Default: 5
  - PressedBorderColor: Color
      Default: Self.HoverBorderColor
  - PressedColor: Color
      Default: Self.Color
  - PressedFill: Color
      Default: Self.Fill
  - RadiusBottomLeft: Number
      Default: 5
  - RadiusBottomRight: Number
      Default: 5
  - RadiusTopLeft: Number
      Default: 5
  - RadiusTopRight: Number
      Default: 5
  - Reset: Boolean
      Default: false
  - Size: Number
      Default: 21
  - Strikethrough: Boolean
      Default: false
  - TabIndex: Number
      Default: 0
  - Tooltip: Text
      Default: ""
  - Underline: Boolean
      Default: false
  - VirtualKeyboardMode: Enum
      Default: VirtualKeyboardMode.Auto
      Enum name: VirtualKeyboardMode
      Enum values: Auto, Numeric, Text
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
      Default: 70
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
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - Clear: Boolean - Affichez ou masquez le bouton Effacer de la zone de texte d’entrée.
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisabledBorderColor: Color - Couleur de la bordure lorsque l’élément visuel est désactivé.
  - DisabledColor: Color - Couleur de police lorsque l’élément visuel est désactivé.
  - DisabledFill: Color - Couleur de remplissage lorsque l’élément visuel est désactivé.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - EnableSpellCheck: Boolean - Activez/désactivez la vérification orthographique.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - Format: Enum - Modifiez la manière dont la zone de texte d’entrée formate le texte.
  - Height: Number - Hauteur de l’objet visuel.
  - HintText: Text - Échantillon ou texte instructionnel masqué lors de la sélection de la zone de texte.
  - HoverBorderColor: Color - Couleur de bordure lors du passage sur l’élément visuel.
  - HoverColor: Color - Couleur de la police au pointage sur un élément visuel.
  - HoverFill: Color - Couleur de remplissage au pointage sur un élément visuel.
  - Italic: Boolean - Affichez le texte à l’aide du style de police italique
  - LineHeight: Number - Espace entre les lignes de texte.
  - Mode: Enum - Modifiez la manière dont la zone de texte d’entrée affiche le texte.
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - PressedBorderColor: Color - Couleur de bordure lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedColor: Color - Couleur de police lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedFill: Color - Couleur de remplissage lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - RadiusBottomLeft: Number
  - RadiusBottomRight: Number
  - RadiusTopLeft: Number
  - RadiusTopRight: Number
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - Strikethrough: Boolean - Affichez le texte à l’aide du style de police barré
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - Text: Text
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Underline: Boolean - Affichez le texte à l’aide du style de police souligné
  - VirtualKeyboardMode: Enum - Type de clavier virtuel affiché sur les appareils à écran tactile
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
