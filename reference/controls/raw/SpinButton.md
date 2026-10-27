# Control SpinButton
Part of the control family FluentV9.

Control creation keywords:
```yaml
Control: SpinButton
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
  - DelayOutput: Boolean
      Default: false
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - FontSize: Number
      Default: 0
  - Height: Number
      Default: 32
  - Max: Number
      Default: 100
  - Min: Number
      Default: 0
  - OnChange: Boolean
      Default: false
  - Precision: Number
      Default: 0
  - Step: Number
      Default: 1
  - Value: Number
      Default: 50
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 320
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
      Default: 320

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Height: Number - Hauteur de l’objet visuel.
  - Value: Number - Nombre qui s’affiche sur un contrôle ou que l’utilisateur saisit dans un contrôle.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
