# Control DataGrid
Part of the control family Classic.
Do not use DataGrid unless it's already present in this app. Use the updated ModernDataGrid instead for any new instances in this app.

Control creation keywords:
```yaml
Control: DataGrid
```

Containment:
- Declared nesting: supports=True, replicates=False
- YAML children supported: True; Canvas Component descendants supported: False
- Supported immediate parents: DataCard, Screen, TypedDataCard
- Supported immediate children: unresolved internal template: customControl
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - Color: Color
      Default: RGBA(0, 0, 0, 1)
  - ContentLanguage: Text
      Default: ""
  - Fill: Color
      Default: RGBA(0, 0, 0, 0)
  - Font: Enum
      Default: App.Theme.Font
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontWeight: Enum
      Default: FontWeight.Normal
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - HeadingColor: Color
      Default: App.Theme.Colors.PrimaryForeground
  - HeadingFill: Color
      Default: App.Theme.Colors.Primary
  - HeadingFont: Enum
      Default: App.Theme.Font
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - HeadingFontWeight: Enum
      Default: FontWeight.Normal
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - HeadingSize: Number
      Default: 21
  - Height: Number
      Default: 500
  - HoverColor: Color
      Default: RGBA(0, 0, 0, 1)
  - HoverFill: Color
      Default: App.Theme.Colors.Lighter80
  - Items: Table
  - NoDataText: Text
      Default: "Nous n’avons trouvé aucune donnée à afficher pour l’instant"
  - SelectedColor: Color
      Default: RGBA(0, 0, 0, 1)
  - SelectedFill: Color
      Default: App.Theme.Colors.Lighter70
  - Size: Number
      Default: 21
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
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - HeadingColor: Color - Couleur de titre du contrôle Table de données
  - HeadingFill: Color - Couleur de remplissage du titre du contrôle Table de données
  - HeadingFont: Enum - Police de titre du contrôle Table de données
  - HeadingFontWeight: Enum - Épaisseur de la police de titre du contrôle Table de données
  - HeadingSize: Number - Taille de police de titre du contrôle Table de données
  - Height: Number - Hauteur de l’objet visuel.
  - HoverColor: Color - Couleur d'élément survolé du contrôle Table de données
  - HoverFill: Color - Couleur de remplissage de l'élément survolé du contrôle Table de données
  - NoDataText: Text - Message à afficher quand le contrôle Table de données ne contient aucune donnée
  - Selected: Record
  - SelectedColor: Color - Couleur de thème d'accentuation utilisée pour l'élément sélectionné
  - SelectedFill: Color - Couleur de thème d'accentuation utilisée pour l'élément sélectionné
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
