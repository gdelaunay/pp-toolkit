# Control PDFViewer
Part of the control family Classic.

Control creation keywords:
```yaml
Control: PDFViewer
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
- Supported immediate parents: Screen, unresolved internal template: component
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - BorderColor: Color
      Default: RGBA(0, 0, 0, 1)
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - ContentLanguage: Text
      Default: ""
  - DisabledBorderColor: Color
      Default: ColorFade(Self.BorderColor, 40%)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Document: Blob
      Default: SamplePdf
  - Fill: Color
      Default: RGBA(0, 0, 0, 0.5)
  - FindNext: Boolean
      Default: false
  - FindPrevious: Boolean
      Default: false
  - FindText: Text
      Default: ""
  - Height: Number
      Default: 300
  - HoverBorderColor: Color
      Default: Self.BorderColor
  - OnStateChange: Boolean
      Default: false
  - PaddingBottom: Number
      Default: 0
  - PaddingLeft: Number
      Default: 0
  - PaddingRight: Number
      Default: 0
  - PaddingTop: Number
      Default: 0
  - Page: Number
      Default: 1
  - Password: Text
      Default: ""
  - PressedBorderColor: Color
      Default: Self.HoverBorderColor
  - ShowControls: Boolean
      Default: false
  - ShowPasswordPrompt: Boolean
      Default: true
  - Tooltip: Text
      Default: ""
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 300
  - X: Number
      Default: 0
  - Y: Number
      Default: 0
  - Zoom: Number
      Default: Zoom.FitWidth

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
      Default: 300
  - LayoutMinWidth: Number
      Default: 300

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - ActualZoom: Number - Niveau de zoom du document affiché (100 = taille réelle)
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - CurrentFindText: Text - Terme recherché actuellement en surbrillance dans le document PDF
  - CurrentPage: Number - Numéro de la page affichée.
  - DisabledBorderColor: Color - Couleur de la bordure lorsque l’élément visuel est désactivé.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - Height: Number - Hauteur de l’objet visuel.
  - HoverBorderColor: Color - Couleur de bordure lors du passage sur l’élément visuel.
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - Page: Number - Page du document à afficher
  - PageCount: Number - Nombre de pages dans le document chargé
  - PasswordState: Enum - État de mot de passe du document PDF.
  - PressedBorderColor: Color - Couleur de bordure lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - ShowControls: Boolean - Afficher ou masquer les contrôles pour l’interaction avec l’élément visuel.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
