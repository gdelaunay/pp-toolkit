# Control ModernProgressBar
Part of the control family React.

Control creation keywords:
```yaml
Control: ModernProgressBar
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: "Barre de progression"
  - BasePaletteColor: Color
  - ContentLanguage: Text
      Default: ""
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - FillColor: Color
  - Height: Number
      Default: 32
  - Indeterminate: Boolean
      Default: false
  - Max: Number
      Default: 100
  - ProgressColor: Enum
      Default: ProgressColor.Brand
      Enum name: ProgressColor
      Enum values: Brand, Error, Success, Warning
  - Shape: Enum
      Default: ProgressShape.Rounded
      Enum name: ProgressShape
      Enum values: Rounded, Square
  - Thickness: Enum
      Default: ProgressThickness.Medium
      Enum name: ProgressThickness
      Enum values: Large, Medium
  - Tooltip: Text
      Default: ""
  - TrackColor: Color
  - Value: Number
      Default: 50
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 560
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
      Default: 32
  - LayoutMinWidth: Number
      Default: 560

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - BasePaletteColor: Color - Choisissez une palette de couleurs différente de celle du thème.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Height: Number - Hauteur de l’objet visuel.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Value: Number - Valeur de progression actuelle (numérique).
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
