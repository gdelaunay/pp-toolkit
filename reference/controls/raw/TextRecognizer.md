# Control TextRecognizer
Part of the control family MixedReality.

Control creation keywords:
```yaml
Control: TextRecognizer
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
  - OnChange: Boolean
      Default: false
  - ShowBoundingBoxes: Boolean
      Default: true
  - ShowControls: Boolean
      Default: true
  - TabIndex: Number
      Default: 0
  - Text: Text
      Default: "+ Nouvelle image"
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
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - FullText: Text - Propriété contenant le texte complet extrait du document.
  - Height: Number
  - OriginalImage: Text - Image d'origine du contrôle de reconnaissance de texte
  - Results: Record - Propriété contenant les lignes de texte extraites après une numérisation d'image.
  - Selected: Record - Propriété contenant le texte, le cadre englobant et le numéro de page de la zone sélectionnée.
  - ShouldReset: Boolean
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
