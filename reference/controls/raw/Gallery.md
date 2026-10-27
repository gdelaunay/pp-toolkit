# Control Gallery
Part of the control family Classic.

Control creation keywords:
```yaml
Control: Gallery
Variant: <variant name> # (required) see below for the list of variants
```

Containment:
- Declared nesting: supports=True, replicates=True
- YAML children supported: True; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

The `Variant` keyword is required and must be one of the following:
- `Horizontal`
- `VariableHeight`
- `Vertical`
Note: The list of variants above has been filtered to only include variants expected to be created by Agents.

Input Properties:
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - ContentLanguage: Text
      Default: ""
  - Default: Record
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Fill: Color
      Default: RGBA(0, 0, 0, 0)
  - FocusedBorderColor: Color
      Default: Self.BorderColor
  - FocusedBorderThickness: Number
      Default: 4
  - LoadingSpinnerColor: Color
      Default: Self.BorderColor
  - NavigationStep: Number
      Default: 1
  - Selectable: Boolean
      Default: true
  - ShowNavigation: Boolean
      Default: false
  - TabIndex: Number
      Default: -1
  - Transition: Enum
      Default: Transition.None
      Enum name: Transition
      Enum values: None, Pop, Push
  - Visible: Boolean
      Default: true

Additional input properties for variant `Horizontal`:
  - AccessibleLabel: Text
      Default: ""
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderThickness: Number
      Default: 0
  - DelayItemLoading: Boolean
      Default: true
  - Height: Number
      Default: 575
  - Items: Table
      Default: CustomGallerySample
  - LoadingSpinner: Enum
      Default: LoadingSpinner.Data
      Enum name: LoadingSpinner
      Enum values: Controls, Data, None
  - ShowScrollbar: Boolean
      Default: true
  - TemplatePadding: Number
      Default: 5
  - TemplateSize: Number
      Default: If(Self.Layout = Layout.Horizontal, Min(320, Self.Width - 60), Min(320, Self.Height - 60))
  - Width: Number
      Default: 640
  - WrapCount: Number
      Default: 1
  - X: Number
      Default: 0
  - Y: Number
      Default: 0

Additional input properties for variant `VariableHeight`:
  - AccessibleLabel: Text
      Default: ""
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderThickness: Number
      Default: 0
  - DelayItemLoading: Boolean
      Default: true
  - Height: Number
      Default: 575
  - Items: Table
      Default: CustomGallerySample
  - LoadingSpinner: Enum
      Default: LoadingSpinner.Data
      Enum name: LoadingSpinner
      Enum values: Controls, Data, None
  - MaxTemplateSize: Number
      Default: 5000
  - ShowScrollbar: Boolean
      Default: true
  - TemplatePadding: Number
      Default: 5
  - TemplateSize: Number
      Default: 280
  - Width: Number
      Default: 640
  - X: Number
      Default: 0
  - Y: Number
      Default: 0

Additional input properties for variant `Vertical`:
  - AccessibleLabel: Text
      Default: ""
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderThickness: Number
      Default: 0
  - DelayItemLoading: Boolean
      Default: true
  - Height: Number
      Default: 575
  - Items: Table
      Default: CustomGallerySample
  - LoadingSpinner: Enum
      Default: LoadingSpinner.Data
      Enum name: LoadingSpinner
      Enum values: Controls, Data, None
  - ShowScrollbar: Boolean
      Default: true
  - TemplatePadding: Number
      Default: 5
  - TemplateSize: Number
      Default: If(Self.Layout = Layout.Horizontal, Min(280, Self.Width - 60), Min(280, Self.Height - 60))
  - Width: Number
      Default: 640
  - WrapCount: Number
      Default: 1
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
      Default: 287
  - LayoutMinWidth: Number
      Default: 320

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - AllItems: Table
  - AllItemsCount: Number
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - Height: Number - Hauteur de l’objet visuel.
  - Selected: Record
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - TemplateHeight: Number
  - TemplatePadding: Number - Espace entre les modèles répétitifs.
  - TemplateWidth: Number
  - Valid: Boolean - Indique la validité des données.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - VisibleIndex: Number
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
