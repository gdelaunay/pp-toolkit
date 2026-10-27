# Control ViewInMR
Part of the control family MixedReality.

Control creation keywords:
```yaml
Control: ViewInMR
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: True; Canvas Component descendants supported: False
- Supported immediate children: unresolved internal template: ViewInMRTemplate_dataField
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
      Enum name: ViewInMR.DisplayType
      Enum values: ARV_Icon, ARV_IconText, ARV_Text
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
  - Items: Table
  - ItemsLabel: Text
  - ItemsObjectDepth: Text
  - ItemsObjectHeight: Text
  - ItemsObjectWidth: Text
  - ItemsSource: Text
  - ItemsThumbnail: Text
  - ObjectDepth: Number
      Default: 0
  - ObjectHeight: Number
      Default: 0
  - ObjectWidth: Number
      Default: 0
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
  - Source: Text
      Default: "https://raw.githubusercontent.com/microsoft/experimental-pcf-control-assets/master/default_cube.glb"
  - Strikethrough: Boolean
      Default: false
  - TabIndex: Number
      Default: 0
  - Text: Text
      Default: "Afficher en MR"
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
      Enum name: ViewInMR.Units
      Enum values: AR_Centimeters, AR_Feet, AR_Inches, AR_Meters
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
  - ItemsLabel: Text - Étiquette utilisée lors de l’affichage de la source dans une liste
  - ItemsObjectDepth: Text - Profondeur de l’objet à placer (axe Z)
  - ItemsObjectHeight: Text - Hauteur de l’objet à placer (axe Y)
  - ItemsObjectWidth: Text - Largeur de l’objet à placer (axe X)
  - ItemsSource: Text - Source de contenu (modèles ou images 3D) des éléments à afficher en réalité mixte
  - ItemsThumbnail: Text - Miniature affichée lors de l’affichage de la source dans une liste
  - Photos: Record - Les photos de la dernière session de réalité mixte.
  - Selected: Record - Fournir plusieurs sources à placer dans la réalité mixte
  - SelectedItems: Table - Fournir plusieurs sources à placer dans la réalité mixte
  - Source: Text - Source de contenu (.glb pour les objets 3D, .png ou .jpg pour les images 2D) des éléments à afficher dans la réalité mixte
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
