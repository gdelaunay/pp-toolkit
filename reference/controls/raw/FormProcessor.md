# Control FormProcessor
Part of the control family MixedReality.

Control creation keywords:
```yaml
Control: FormProcessor
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - BorderColor: Color
      Default: RGBA(210, 208, 206, 1)
  - BorderStyle: Enum
      Default: "solid"
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 1
  - ContentLanguage: Text
      Default: ""
  - DefaultImage: Text
      Default: ""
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
  - FillColor: Color
      Default: RGBA(61, 95, 174, 1)
  - FontColor: Color
      Default: RGBA(255, 255, 255, 1)
  - Height: Number
      Default: 500
  - ImageDisplayed: Boolean
      Default: true
  - ModelId: Text
      Default: ""
  - OnChange: Boolean
      Default: false
  - ShowBoundingBoxes: Boolean
      Default: true
  - ShowConfidence: Boolean
      Default: true
  - ShowControls: Boolean
      Default: true
  - TabIndex: Number
      Default: 0
  - Text: Text
      Default: "Analyser"
  - Tooltip: Text
      Default: ""
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 350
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
      Default: 500
  - LayoutMinWidth: Number
      Default: 350

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - CheckboxesAndSignatures: Record - Propriété contenant les cases à cocher et les signatures extraites après une analyse de formulaire.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Fields: Record - Propriété contenant les champs extraits après une analyse de formulaire.
  - Height: Number
  - OriginalImage: Text - Image d’origine du contrôle de processeur de formulaire
  - Results: Record - Propriété contenant les champs et les tables de contenu extraites après une numérisation d’image.
  - ShouldReset: Boolean
  - Tables: Record - Propriété contenant les tables extraites après une analyse de formulaire.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
