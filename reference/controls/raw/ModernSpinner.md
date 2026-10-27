# Control ModernSpinner
Part of the control family React.

Control creation keywords:
```yaml
Control: ModernSpinner
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - Appearance: Enum
      Default: SpinnerAppearance.Primary
      Enum name: SpinnerAppearance
      Enum values: Inverted, Primary
  - BasePaletteColor: Color
  - Color: Color
  - ContentLanguage: Text
      Default: ""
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
      Default: 58
  - Italic: Boolean
      Default: false
  - Label: Text
      Default: ""
  - LabelPosition: Enum
      Default: SpinnerLabelPosition.After
      Enum name: SpinnerLabelPosition
      Enum values: Above, After, Before, Below
  - LineHeight: Number
  - PaddingBottom: Number
      Default: 8
  - PaddingLeft: Number
      Default: 8
  - PaddingRight: Number
      Default: 8
  - PaddingTop: Number
      Default: 8
  - Size: Number
      Default: 24
  - SpinnerColor: Color
  - Strikethrough: Boolean
      Default: false
  - Tooltip: Text
      Default: ""
  - TrackColor: Color
  - Underline: Boolean
      Default: false
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 58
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
      Default: 58
  - LayoutMinWidth: Number
      Default: 58

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - Appearance: Enum - Style visuel de la boucle de progression (primaire ou inversé).
  - BasePaletteColor: Color - Choisissez une palette de couleurs différente de celle du thème.
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - Height: Number - Hauteur de l’objet visuel.
  - Italic: Boolean - Affichez le texte à l’aide du style de police italique
  - Label: Text - Texte qui apparaît en regard de la boucle de progression.
  - LabelPosition: Enum - Indique si l’étiquette apparaît avant, après, au-dessus ou au-dessous de la boucle de progression.
  - LineHeight: Number - Espace entre chaque ligne de texte.
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - SpinnerColor: Color - Couleur de l’arc rotatif de la boucle de progression.
  - Strikethrough: Boolean - Affichez le texte à l’aide du style de police barré
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - TrackColor: Color - Couleur de la piste fixe derrière l’arc rotatif.
  - Underline: Boolean - Affichez le texte à l’aide du style de police souligné
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
