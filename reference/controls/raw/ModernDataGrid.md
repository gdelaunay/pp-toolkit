# Control ModernDataGrid
Part of the control family React.

Control creation keywords:
```yaml
Control: ModernDataGrid
```

Containment:
- Declared nesting: supports=True, replicates=False
- YAML children supported: True; Canvas Component descendants supported: False
- Supported immediate children: ModernDataGridColumn
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - AllowExternalSelectedItems: Boolean
      Default: false
  - BasePaletteColor: Color
  - Color: Color
  - ContentLanguage: Text
      Default: ""
  - DefaultSelectedItems: Table
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Font: Enum
      Default: ""
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - Height: Number
      Default: 500
  - Items: Table
  - OnChange: Boolean
      Default: false
  - Required: Boolean
      Default: false
  - Searchable: Boolean
      Default: false
  - SelectMultiple: Boolean
      Default: true
  - ShowAIRowSummary: Boolean
      Default: false
  - ShowHeaders: Boolean
      Default: true
  - ShowSelector: Boolean
      Default: true
  - Size: Number
      Default: 14
  - Sortable: Boolean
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
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - BasePaletteColor: Color - Choisissez une palette de couleurs différente de celle du thème.
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - Height: Number - Hauteur de l’objet visuel.
  - SearchText: Text
  - Selected: Record
  - SelectedItems: Table
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
