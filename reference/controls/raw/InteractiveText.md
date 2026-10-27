# Control InteractiveText
Part of the control family FluentV9.

Control creation keywords:
```yaml
Control: InteractiveText
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AcceptsFocus: Boolean
      Default: true
  - Align: Enum
      Default: ""
      Enum name: Align
      Enum values: Center, Justify, Left, Right
  - AutoHeight: Boolean
      Default: false
  - BorderColor: Color
  - BorderRadius: Number
  - BorderRadiusBottomLeft: Number
  - BorderRadiusBottomRight: Number
  - BorderRadiusTopLeft: Number
  - BorderRadiusTopRight: Number
  - BorderStyle: Enum
      Default: ""
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
  - ContentLanguage: Text
      Default: ""
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Font: Enum
      Default: ""
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontColor: Color
  - FontItalic: Boolean
      Default: false
  - FontSize: Number
      Default: 0
  - FontStrikethrough: Boolean
      Default: false
  - FontUnderline: Boolean
      Default: false
  - FontWeight: Enum
      Default: ""
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Height: Number
      Default: 32
  - HoverFontColor: Color
  - OnSelect: Boolean
      Default: false
  - PaddingBottom: Number
  - PaddingLeft: Number
  - PaddingRight: Number
  - PaddingTop: Number
  - Text: Text
      Default: "Text"
  - VerticalAlign: Enum
      Default: VerticalAlign.Middle
      Enum name: VerticalAlign
      Enum values: Bottom, Middle, Top
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 96
  - Wrap: Boolean
      Default: true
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
      Default: 32
  - LayoutMinWidth: Number
      Default: 96

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Height: Number - La hauteur du contrôle.
  - Text: Text - Texte qui apparaît sur un contrôle.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
