# Control Arrow
Part of the control family Classic.

Control creation keywords:
```yaml
Control: Arrow
Variant: <variant name> # (optional) see below for the list of variants
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

The `Variant` keyword is optional and can be one of the following:
- `BackArrow`

Input Properties:
  - AccessibleLabel: Text
      Default: ""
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
  - DisabledBorderColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledFill: Color
      Default: RGBA(119, 119, 119, .5)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Fill: Color
      Default: App.Theme.Colors.Primary
  - FocusedBorderColor: Color
      Default: Self.BorderColor
  - FocusedBorderThickness: Number
      Default: 2
  - Height: Number
      Default: 100
  - HoverBorderColor: Color
      Default: ColorFade(Self.BorderColor, 20%)
  - HoverFill: Color
      Default: ColorFade(Self.Fill, 15%)
  - OnSelect: Boolean
      Default: false
  - PressedBorderColor: Color
      Default: ColorFade(Self.BorderColor, -20%)
  - PressedFill: Color
      Default: ColorFade(Self.Fill, -15%)
  - TabIndex: Number
      Default: -1
  - Tooltip: Text
      Default: ""
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 100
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
      Default: 100
  - LayoutMinWidth: Number
      Default: 100

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisabledBorderColor: Color - Couleur de la bordure lorsque l’élément visuel est désactivé.
  - DisabledFill: Color - Couleur de remplissage lorsque l’élément visuel est désactivé.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - Height: Number - Hauteur de l’objet visuel.
  - HoverBorderColor: Color - Couleur de bordure lors du passage sur l’élément visuel.
  - HoverFill: Color - Couleur de remplissage au pointage sur un élément visuel.
  - PressedBorderColor: Color - Couleur de bordure lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedFill: Color - Couleur de remplissage lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
