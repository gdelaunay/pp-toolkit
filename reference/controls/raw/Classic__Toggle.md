# Control Classic/Toggle
Part of the control family Classic.

Control creation keywords:
```yaml
Control: Classic/Toggle
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - Color: Color
      Default: RGBA(0, 0, 0, 1)
  - ContentLanguage: Text
      Default: ""
  - Default: Boolean
      Default: false
  - DisabledBorderColor: Color
      Default: RGBA(56, 56, 56, 1)
  - DisabledColor: Color
      Default: RGBA(186, 186, 186, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - FalseFill: Color
      Default: RGBA(128, 130, 133, 1)
  - FalseHoverFill: Color
      Default: ColorFade(Self.FalseFill, 15%)
  - FalseText: Text
      Default: "Désactivée"
  - FocusedBorderColor: Color
      Default: Self.BorderColor
  - FocusedBorderThickness: Number
      Default: 2
  - Font: Enum
      Default: App.Theme.Font
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontWeight: Enum
      Default: FontWeight.Normal
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - HandleFill: Color
      Default: RGBA(255, 255, 255, 1)
  - Height: Number
      Default: 49
  - HoverBorderColor: Color
      Default: ColorFade(Self.BorderColor, 15%)
  - Italic: Boolean
      Default: false
  - LabelPaddingLeft: Number
      Default: 5
  - LabelPaddingRight: Number
      Default: 5
  - OnChange: Boolean
      Default: false
  - OnCheck: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - OnUncheck: Boolean
      Default: false
  - PressedBorderColor: Color
      Default: ColorFade(Self.BorderColor, -15%)
  - Reset: Boolean
      Default: false
  - ShowLabel: Boolean
      Default: true
  - Size: Number
      Default: 21
  - Strikethrough: Boolean
      Default: false
  - TabIndex: Number
      Default: 0
  - TextPosition: Enum
      Default: TextPosition.Right
      Enum name: TextPosition
      Enum values: Left, Right
  - Tooltip: Text
      Default: ""
  - TrueFill: Color
      Default: App.Theme.Colors.Primary
  - TrueHoverFill: Color
      Default: ColorFade(Self.TrueFill, 15%)
  - TrueText: Text
      Default: "Activée"
  - Underline: Boolean
      Default: false
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 154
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
      Default: 49
  - LayoutMinWidth: Number
      Default: 154

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisabledBorderColor: Color - Couleur de la bordure lorsque l’élément visuel est désactivé.
  - DisabledColor: Color - Couleur de police lorsque l’élément visuel est désactivé.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - FalseFill: Color - Couleur de remplissage utilisée dans le contrôle de basculement lorsque sa valeur est définie sur false (désactivé)
  - FalseHoverFill: Color
  - FalseText: Text
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - HandleFill: Color - Couleur de remplissage de la poignée.
  - Height: Number - Hauteur de l’objet visuel.
  - HoverBorderColor: Color - Couleur de bordure lors du passage sur l’élément visuel.
  - Italic: Boolean - Affichez le texte à l’aide du style de police italique
  - LabelPaddingLeft: Number - Espace entre l'étiquette et le contenu à sa gauche.
  - LabelPaddingRight: Number - Espace entre l'étiquette et le contenu à sa droite.
  - PressedBorderColor: Color - Couleur de bordure lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - ShowLabel: Boolean - Affichez ou masquez l'étiquette de valeur pour ce contrôle.
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - Strikethrough: Boolean - Affichez le texte à l’aide du style de police barré
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - TextPosition: Enum - Disposition de l'étiquette de valeur.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - TrueFill: Color - Couleur de remplissage utilisée dans le contrôle de basculement lorsque sa valeur est définie sur true (activé)
  - TrueHoverFill: Color
  - TrueText: Text
  - Underline: Boolean - Affichez le texte à l’aide du style de police souligné
  - Value: Boolean
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
