# Control MeasureInMR
Part of the control family MixedReality.

Control creation keywords:
```yaml
Control: MeasureInMR
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: True; Canvas Component descendants supported: False
- Supported immediate children: unresolved internal template: MeasureInMRTemplate_dataField
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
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
  - BoxDraw: Boolean
      Default: false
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
      Enum name: MeasureInMR.DisplayType
      Enum values: MSR_Icon, MSR_IconText, MSR_Text
  - EnableShadows: Boolean
      Default: false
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
  - Items: Table
  - ItemsBoxDraw: Text
  - ItemsLabels: Text
  - ItemsMeasurementType: Text
  - MeasurementType: Enum
      Default: "Freeform"
      Enum name: MeasureInMR.MeasurementType
      Enum values: Area, Distance, Freeform, Volume
  - OnChange: Boolean
      Default: false
  - OnMixedRealitySelect: Boolean
      Default: false
  - OnSelect: Boolean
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
  - Strikethrough: Boolean
      Default: false
  - TabIndex: Number
      Default: 0
  - Text: Text
      Default: "Mesure en MR"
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
      Enum name: MeasureInMR.Units
      Enum values: MSR_Centimeters, MSR_Feet, MSR_Inches, MSR_Meters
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
  - ItemsBoxDraw: Text - Colonne booléenne dans la source de données Éléments qui spécifie les remplacements de dessin de boîte (vrai, faux ou non spécifié) pour chaque mesure prévue
  - ItemsLabels: Text - Colonne de chaîne de la source de données Éléments qui spécifie les étiquettes des mesures
  - ItemsMeasurementType: Text - Colonne de chaîne dans la source de données Éléments qui spécifie les remplacements de type de mesure (distance, zone, volume, forme libre ou non spécifié) pour chaque mesure prévue
  - Measurements: Record - Détails de chaque mesure prise.
  - Photos: Record - Photos de la dernière session de réalité mixte
  - Selected: Record - Ensemble de mesures que l’utilisateur doit capturer
  - SelectedItems: Table - Ensemble de mesures que l’utilisateur doit capturer
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
