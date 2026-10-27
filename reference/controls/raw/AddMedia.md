# Control AddMedia
Part of the control family Classic.

Control creation keywords:
```yaml
Control: AddMedia
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - Align: Enum
      Default: Align.Center
      Enum name: Align
      Enum values: Center, Justify, Left, Right
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - ChangePictureText: Text
      Default: "Modifier l’image"
  - Color: Color
      Default: RGBA(0, 0, 0, 1)
  - ContentLanguage: Text
      Default: ""
  - DisabledBorderColor: Color
      Default: RGBA(56, 56, 56, 1)
  - DisabledColor: Color
      Default: RGBA(186, 186, 186, 1)
  - DisabledFill: Color
      Default: RGBA(119, 119, 119, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Fill: Color
      Default: RGBA(255, 255, 255, 1)
  - FocusedBorderColor: Color
      Default: Self.BorderColor
  - FocusedBorderThickness: Number
      Default: 2
  - Font: Enum
      Default: Font.'Open Sans'
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontWeight: Enum
      Default: FontWeight.Semibold
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Height: Number
      Default: 432
  - HoverBorderColor: Color
      Default: ColorFade(Self.BorderColor, 20%)
  - HoverColor: Color
      Default: Self.Color
  - HoverFill: Color
      Default: ColorFade(Self.Fill, 20%)
  - Italic: Boolean
      Default: false
  - OnChange: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - Padding: Number
      Default: 0
  - PressedBorderColor: Color
      Default: ColorFade(Self.BorderColor, -20%)
  - PressedColor: Color
      Default: Self.Color
  - PressedFill: Color
      Default: ColorFade(Self.Fill, -20%)
  - Reset: Boolean
      Default: false
  - Size: Number
      Default: 11
  - Strikethrough: Boolean
      Default: false
  - TabIndex: Number
      Default: 0
  - Text: Text
      Default: "Appuyer ou cliquer pour ajouter une image"
  - Tooltip: Text
      Default: ""
  - Underline: Boolean
      Default: false
  - UseMobileCamera: Boolean
      Default: false
  - VerticalAlign: Enum
      Default: VerticalAlign.Middle
      Enum name: VerticalAlign
      Enum values: Bottom, Middle, Top
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 575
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
      Default: 432
  - LayoutMinWidth: Number
      Default: 575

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
  - ChangePictureText: Text
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisabledBorderColor: Color - Couleur de la bordure lorsque l’élément visuel est désactivé.
  - DisabledColor: Color - Couleur de police lorsque l’élément visuel est désactivé.
  - DisabledFill: Color - Couleur de remplissage lorsque l’élément visuel est désactivé.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Error: Text
  - FileName: Text
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - Height: Number - Hauteur de l’objet visuel.
  - HoverBorderColor: Color - Couleur de bordure lors du passage sur l’élément visuel.
  - HoverColor: Color - Couleur de la police au pointage sur un élément visuel.
  - HoverFill: Color - Couleur de remplissage au pointage sur un élément visuel.
  - Italic: Boolean - Affichez le texte à l’aide du style de police italique
  - Media: Text
  - Padding: Number - Espace autour du contenu intérieur de l’élément visuel.
  - PressedBorderColor: Color - Couleur de bordure lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedColor: Color - Couleur de police lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedFill: Color - Couleur de remplissage lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - Strikethrough: Boolean - Affichez le texte à l’aide du style de police barré
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - Text: Text - Texte à afficher.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Underline: Boolean - Affichez le texte à l’aide du style de police souligné
  - VerticalAlign: Enum - Modifier l’alignement vertical du texte dans l’élément visuel.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
