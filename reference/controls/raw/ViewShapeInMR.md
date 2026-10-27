# Control ViewShapeInMR
Part of the control family MixedReality.

Control creation keywords:
```yaml
Control: ViewShapeInMR
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AltText: Text
      Default: ""
  - BorderFillColor: Color
      Default: RGBA(47, 81, 151, 1)
  - BorderRadius: Number
      Default: 10
  - BorderStyle: Enum
      Default: "solid"
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 2
  - ContentLanguage: Text
      Default: ""
  - Disabled: Boolean
      Default: false
  - DisabledBorderColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledContentColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledFillColor: Color
      Default: RGBA(244, 244, 244, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DisplayType: Enum
      Default: "IconText"
      Enum name: ViewShapeInMR.DisplayType
      Enum values: SHP_Icon, SHP_IconText, SHP_Text
  - EnableMarkerDetection: Boolean
      Default: false
  - EnableOcclusion: Boolean
      Default: true
  - EnableShadows: Boolean
      Default: true
  - FillColor: Color
      Default: RGBA(56, 96, 178, 1)
  - Font: Enum
      Default: "'Open Sans', sans-serif"
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontSize: Number
      Default: 20
  - FontWeight: Enum
      Default: "600"
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Height: Number
      Default: 70
  - HoverBorderColor: Color
      Default: RGBA(88, 115, 171, 1)
  - HoverContentColor: Color
      Default: RGBA(255, 255, 255, 1)
  - HoverFillColor: Color
      Default: RGBA(47, 81, 151, 1)
  - Italic: Boolean
      Default: false
  - OnChange: Boolean
      Default: false
  - OnMixedRealitySelect: Boolean
      Default: false
  - PaddingBottom: Number
      Default: 5
  - PaddingLeft: Number
      Default: 5
  - PaddingRight: Number
      Default: 5
  - PaddingTop: Number
      Default: 5
  - PressedBorderColor: Color
      Default: RGBA(56, 96, 178, 1)
  - PressedContentColor: Color
      Default: RGBA(56, 96, 178, 1)
  - PressedFillColor: Color
      Default: RGBA(255, 255, 255, 1)
  - ShapeDepth: Number
      Default: 1
  - ShapeHeight: Number
      Default: 1
  - ShapeWidth: Number
      Default: 1
  - Strikethrough: Boolean
      Default: false
  - TabIndex: Number
      Default: 0
  - Text: Text
      Default: "Placer un cube"
  - TextAlignment: Enum
      Default: "center"
      Enum name: Align
      Enum values: Center, Justify, Left, Right
  - TextColor: Color
      Default: RGBA(255, 255, 255, 1)
  - Tooltip: Text
      Default: ""
  - Underline: Boolean
      Default: false
  - Units: Enum
      Default: "Meters"
      Enum name: ViewShapeInMR.Units
      Enum values: SHP_Centimeters, SHP_Feet, SHP_Inches, SHP_Meters
  - VerticalAlign: Enum
      Default: "middle"
      Enum name: VerticalAlign
      Enum values: Bottom, Middle, Top
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 280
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
      Default: 280

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Height: Number - Hauteur de l’objet visuel.
  - Photos: Record - Photos de la dernière session de réalité mixte
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
