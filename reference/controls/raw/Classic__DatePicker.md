# Control Classic/DatePicker
Part of the control family Classic.

Control creation keywords:
```yaml
Control: Classic/DatePicker
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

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
      Default: 2
  - Color: Color
      Default: RGBA(0, 0, 0, 1)
  - ContentLanguage: Text
      Default: ""
  - DateTimeZone: Enum
      Default: DateTimeZone.Local
      Enum name: DateTimeZone
      Enum values: Local, UTC
  - DefaultDate: DateTime
      Default: Today()
  - DisabledBorderColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledFill: Color
      Default: RGBA(244, 244, 244, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - EndYear: Number
      Default: 2050
  - Fill: Color
      Default: RGBA(255, 255, 255, 1)
  - FocusedBorderColor: Color
      Default: Self.BorderColor
  - FocusedBorderThickness: Number
      Default: 4
  - Font: Enum
      Default: App.Theme.Font
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontWeight: Enum
      Default: FontWeight.Normal
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Format: Text
      Default: DateTimeFormat.ShortDate
  - Height: Number
      Default: 70
  - IconBackground: Color
      Default: App.Theme.Colors.Primary
  - IconFill: Color
      Default: App.Theme.Colors.PrimaryForeground
  - InputTextPlaceholder: Text
      Default: If(IsBlank(Self.SelectedDate), Text(Date(2001,12,31), Self.Format, Self.Language))
  - IsEditable: Boolean
      Default: false
  - Italic: Boolean
      Default: false
  - Language: Text
  - OnChange: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - PaddingBottom: Number
      Default: 5
  - PaddingLeft: Number
      Default: 12
  - PaddingRight: Number
      Default: 5
  - PaddingTop: Number
      Default: 0
  - Reset: Boolean
      Default: false
  - Size: Number
      Default: 24
  - StartOfWeek: Enum
      Default: StartOfWeek.Sunday
      Enum name: StartOfWeek
      Enum values: Friday, Monday, MondayZero, Saturday, Sunday, Thursday, Tuesday, Wednesday
  - StartYear: Number
      Default: 1970
  - TabIndex: Number
      Default: 0
  - Tooltip: Text
      Default: ""
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 575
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
      Default: 70
  - LayoutMinWidth: Number
      Default: 575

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
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisabledBorderColor: Color - Couleur de la bordure lorsque l’élément visuel est désactivé.
  - DisabledColor: Color - Couleur de police lorsque l’élément visuel est désactivé.
  - DisabledFill: Color - Couleur de remplissage lorsque l’élément visuel est désactivé.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - Format: Text - Format de date que la zone de texte du sélecteur de dates utilise
  - Height: Number - Hauteur de l’objet visuel.
  - IconBackground: Color
  - IconFill: Color
  - InputTextPlaceholder: Text - Texte d’instruction affiché à l’intention de l’utilisateur lorsque la valeur est vide.
  - IsEditable: Boolean - Indique si la date peut être définie en tapant directement dans la zone de texte.
  - Italic: Boolean - Affichez le texte à l’aide du style de police italique
  - Language: Text - Langage que la zone de texte du sélecteur de dates utilise
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - SelectedDate: Date
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
