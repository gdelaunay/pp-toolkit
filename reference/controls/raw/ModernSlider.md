# Control ModernSlider
Part of the control family React.

Control creation keywords:
```yaml
Control: ModernSlider
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - BasePaletteColor: Color
  - ContentLanguage: Text
      Default: ""
  - Default: Number
      Default: 50
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Height: Number
      Default: 64
  - LayoutDirection: Enum
      Default: LayoutDirection.Horizontal
      Enum name: LayoutDirection
      Enum values: Horizontal, Vertical
  - Max: Number
      Default: 100
  - Min: Number
      Default: 0
  - OnChange: Boolean
      Default: false
  - Size: Enum
      Default: SliderSize.Medium
      Enum name: SliderSize
      Enum values: Medium, Small
  - Tooltip: Text
      Default: ""
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 500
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
      Default: 64
  - LayoutMinWidth: Number
      Default: 500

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
  - LayoutDirection: Enum - Direction
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Value: Number - Valeur actuelle du curseur.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
