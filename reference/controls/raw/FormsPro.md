# Control FormsPro
Part of the control family Classic.

Control creation keywords:
```yaml
Control: FormsPro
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
      Default: 2
  - ContentLanguage: Text
      Default: ""
  - Contextparameters: Record
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Height: Number
      Default: 300
  - OnSelect: Boolean
      Default: false
  - SurveyID: Text
      Default: ""
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 300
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
      Default: 300
  - LayoutMinWidth: Number
      Default: 300

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - Contextparameters: Record - Entrer les paramètres de contexte en tant que paires clé-valeur séparées par des virgules
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Height: Number - Hauteur de l’objet visuel.
  - SurveyID: Text - Contient l’ID du sondage à afficher.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
