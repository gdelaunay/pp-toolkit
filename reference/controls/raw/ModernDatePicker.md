# Control ModernDatePicker
Part of the control family React.

Control creation keywords:
```yaml
Control: ModernDatePicker
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - Appearance: Enum
      Default: Appearance.FilledDarker
      Enum name: Appearance
      Enum values: FilledDarker, FilledLighter, Outline
  - BasePaletteColor: Color
  - BorderColor: Color
  - BorderStyle: Enum
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
  - Color: Color
  - ContentLanguage: Text
      Default: ""
  - DateTimeZone: Enum
      Default: DateTimeZone.Local
      Enum name: DateTimeZone
      Enum values: Local, UTC
  - DefaultDate: Date
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - EndDate: Date
      Default: Date(Year(Today())+100, 12, 31)
  - Fill: Color
  - Font: Enum
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontWeight: Enum
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Format: Enum
      Default: DatePickerFormat.LongAbbreviated
      Enum name: DatePickerFormat
      Enum values: LongAbbreviated, Short, YearMonth
  - Height: Number
      Default: 64
  - IsEditable: Boolean
      Default: false
  - Italic: Boolean
      Default: false
  - OnChange: Boolean
      Default: false
  - PaddingBottom: Number
  - PaddingLeft: Number
  - PaddingRight: Number
  - PaddingTop: Number
  - Placeholder: Text
      Default: "Sélectionnez une date"
  - RadiusBottomLeft: Number
  - RadiusBottomRight: Number
  - RadiusTopLeft: Number
  - RadiusTopRight: Number
  - Size: Number
      Default: 24
  - StartDate: Date
      Default: Date(1900, 1, 1)
  - StartOfWeek: Enum
      Default: StartOfWeek.Sunday
      Enum name: StartOfWeek
      Enum values: Friday, Monday, MondayZero, Saturday, Sunday, Thursday, Tuesday, Wednesday
  - Strikethrough: Boolean
      Default: false
  - Underline: Boolean
      Default: false
  - ValidationState: Enum
      Default: ValidationState.None
      Enum name: ValidationState
      Enum values: Error, None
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
      Default: 64
  - LayoutMinWidth: Number
      Default: 560

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - Appearance: Enum - Style visuel du contrôle.
  - BasePaletteColor: Color - Choisissez une palette de couleurs différente de celle du thème.
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - Height: Number - Hauteur de l’objet visuel.
  - Italic: Boolean - Affichez le texte à l’aide du style de police italique
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - Placeholder: Text - Texte d’instruction affiché lorsqu’aucune date n’est sélectionnée.
  - RadiusBottomLeft: Number
  - RadiusBottomRight: Number
  - RadiusTopLeft: Number
  - RadiusTopRight: Number
  - SelectedDate: Date - Valeur de date actuellement sélectionnée dans le sélecteur de dates
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - Strikethrough: Boolean - Affichez le texte à l’aide du style de police barré
  - Underline: Boolean - Affichez le texte à l’aide du style de police souligné
  - ValidationState: Enum - État de validation du contrôle d’entrée. Permet d’indiquer des erreurs ou des avertissements à l’utilisateur.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
