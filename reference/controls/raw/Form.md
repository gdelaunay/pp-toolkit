# Control Form
Part of the control family Classic.

Control creation keywords:
```yaml
Control: Form
Variant: <variant name> # (optional) see below for the list of variants
Layout: <layout name> # (required) one of: `Vertical`, `Horizontal`
```

Containment:
- Declared nesting: supports=True, replicates=True
- YAML children supported: True; Canvas Component descendants supported: False
- Supported immediate parents: GroupContainer, Screen
- Supported immediate children: DataCard, TypedDataCard
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

The `Variant` keyword is optional and can be one of the following:
- `Classic`
- `Modern`

Input Properties:
  - AcceptsFocus: Boolean
      Default: false
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - ContentLanguage: Text
      Default: ""
  - DataSource: Table
  - DefaultMode: Enum
      Default: FormMode.Edit
      Enum name: FormMode
      Enum values: Edit, New, View
  - Fill: Color
      Default: RGBA(0, 0, 0, 0)
  - FocusedBorderColor: Color
      Default: Self.BorderColor
  - FocusedBorderThickness: Number
      Default: 4
  - Height: Number
      Default: 500
  - Item: Record
  - NumberOfColumns: Number
      Default: 1
  - OnFailure: Boolean
      Default: false
  - OnReset: Boolean
      Default: false
  - OnSuccess: Boolean
      Default: false
  - SnapToColumns: Boolean
      Default: true
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 640
  - X: Number
      Default: 0
  - Y: Number
      Default: 0

Additional input properties if a child of a Vertical or Horizontal GroupContainer:
  - AlignInContainer: Enum
      Default: AlignInContainer.Stretch
      Enum name: AlignInContainer
      Enum values: Center, End, SetByContainer, Start, Stretch
  - FillPortions: Number
      Default: 1
  - LayoutMaxHeight: Number
      Default: 0
  - LayoutMaxWidth: Number
      Default: 0
  - LayoutMinHeight: Number
      Default: 250
  - LayoutMinWidth: Number
      Default: 320

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AcceptsFocus: Boolean - Indique si ce champ peut recevoir le focus clavier.
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - Mode d'affichage actuel du formulaire
  - Error: Text - Message d’erreur
  - ErrorKind: Enum - Type d’erreur
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - Height: Number - Hauteur de l’objet visuel.
  - LastSubmit: Record - Dernière ligne correctement envoyée.
  - Mode: Enum - Mode actuel du formulaire
  - Unsaved: Boolean - Indique si le formulaire a été modifié
  - Updates: Record
  - Valid: Boolean - Indique la validité des données.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
