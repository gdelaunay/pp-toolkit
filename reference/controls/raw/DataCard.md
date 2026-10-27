# Control DataCard
Part of the control family Classic.

Control creation keywords:
```yaml
Control: DataCard
Variant: <variant name> # (optional) see below for the list of variants
```

Containment:
- Declared nesting: supports=True, replicates=False
- YAML children supported: True; Canvas Component descendants supported: True
- Supported immediate parents: FluidGrid, Form, FormViewer
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

The `Variant` keyword is optional and can be one of the following:
- `BlankCard`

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
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Fill: Color
      Default: RGBA(0, 0, 0, 0)
  - Height: Number
      Default: 225
  - Update: Record
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 500
  - WidthFit: Boolean
      Default: false
  - X: Number
      Default: 0
      Required: true
  - Y: Number
      Default: 0
      Required: true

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
      Default: 112
  - LayoutMinWidth: Number
      Default: 250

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
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - Height: Number - Hauteur de l’objet visuel.
  - Update: Record - Mise à jour à appliquer à une Source de données pour une valeur de contrôle modifiée, exprimée sous la forme d’un Enregistrement. Agrégée par la propriété Mises à jour de Galeries, et utilisée avec la fonction Correctif. Si l’utilisateur n’a pas modifié la valeur de ce contrôle, cette propriété est vide.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - WidthFit: Boolean - Largeur que cette carte atteint pour s'ajuster au formulaire.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
