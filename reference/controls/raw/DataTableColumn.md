# Control DataTableColumn
Part of the control family Classic.

Control creation keywords:
```yaml
Control: DataTableColumn
Variant: <variant name> # (required) see below for the list of variants
```

Containment:
- Declared nesting: supports=True, replicates=False
- YAML children supported: True; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

The `Variant` keyword is required and must be one of the following:
- `Boolean`
- `ComplexOptionSet`
- `ComplexType`
- `Currency`
- `DateTime`
- `Email`
- `Number`
- `Phone`
- `Textual`
- `Url`

Input Properties:
  - AutoWidth: Boolean
      Default: true
  - ContentLanguage: Text
      Default: ""
  - FieldDisplayName: Text
  - FieldName: Text
  - IsHyperlink: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - Order: Number
      Default: -1
  - Text: Text
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 100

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
      Default: Parent.Height
  - LayoutMinWidth: Number
      Default: 50

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AutoWidth: Boolean
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - FieldDisplayName: Text
  - IsHyperlink: Boolean
  - Order: Number - Ordre
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
