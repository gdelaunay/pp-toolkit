# Control ModernTabList
Part of the control family React.

Control creation keywords:
```yaml
Control: ModernTabList
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - Align: Enum
      Default: Align.Left
      Enum name: Align
      Enum values: Center, Justify, Left, Right
  - Alignment: Enum
      Default: LayoutDirection.Horizontal
      Enum name: LayoutDirection
      Enum values: Horizontal, Vertical
  - Appearance: Enum
      Default: TabListAppearance.Transparent
      Enum name: TabListAppearance
      Enum values: FilledCircular, Subtle, SubtleCircular, Transparent
  - BasePaletteColor: Color
  - Color: Color
  - ContentLanguage: Text
      Default: ""
  - Default: Record
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Font: Enum
      Default: ""
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontWeight: Enum
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Height: Number
      Default: 72
  - Italic: Boolean
      Default: false
  - ItemDisplayText: Text
      Default: ThisItem.Value
  - Items: Table
      Default: Table({Value: "Article 1"}, {Value: "Article 2"}, {Value: "Élément 3"})
  - OnChange: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - PaddingBottom: Number
  - PaddingLeft: Number
  - PaddingRight: Number
  - PaddingTop: Number
  - Size: Number
      Default: 26
  - Strikethrough: Boolean
      Default: false
  - TabSize: Enum
      Default: TabSize.Large
      Enum name: TabSize
      Enum values: Large, Medium, Small
  - Underline: Boolean
      Default: false
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 360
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
      Default: 72
  - LayoutMinWidth: Number
      Default: 360

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - Align: Enum
  - Alignment: Enum - Orientation des onglets (horizontale ou verticale).
  - Appearance: Enum - Style visuel des onglets (transparent, subtile, circulaire subtile ou circulaire remplie).
  - BasePaletteColor: Color - Choisissez une palette de couleurs différente de celle du thème.
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - Height: Number - Hauteur de l’objet visuel.
  - Italic: Boolean - Affichez le texte à l’aide du style de police italique
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - Selected: Record
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - Strikethrough: Boolean - Affichez le texte à l’aide du style de police barré
  - TabSize: Enum - Taille des onglets (petit, moyen ou grand).
  - Underline: Boolean - Affichez le texte à l’aide du style de police souligné
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
