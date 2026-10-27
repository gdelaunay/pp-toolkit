# Control Lookup
Part of the control family Classic.

Control creation keywords:
```yaml
Control: Lookup
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - AllowEmptySelection: Boolean
      Default: false
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 2
  - ChevronBackground: Color
      Default: App.Theme.Colors.Primary
  - ChevronDisabledBackground: Color
      Default: RGBA(166, 166, 166, 1)
  - ChevronDisabledFill: Color
      Default: RGBA(244, 244, 244, 1)
  - ChevronFill: Color
      Default: App.Theme.Colors.PrimaryForeground
  - ChevronHoverBackground: Color
      Default: App.Theme.Colors.Darker10
  - ChevronHoverFill: Color
      Default: App.Theme.Colors.PrimaryForeground
  - Color: Color
      Default: RGBA(0, 0, 0, 1)
  - ContentLanguage: Text
      Default: ""
  - DataField: Text
      Default: ""
  - DataSource: Table
  - Default: Record
  - DisabledBorderColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledFill: Color
      Default: RGBA(244, 244, 244, 1)
  - DisplayFields: Number
      Default: 1
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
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
  - Height: Number
      Default: 70
  - HoverBorderColor: Color
      Default: ColorFade(Self.BorderColor, 15%)
  - HoverColor: Color
      Default: RGBA(0, 0, 0, 1)
  - HoverFill: Color
      Default: App.Theme.Colors.Lighter70
  - Italic: Boolean
      Default: false
  - OnChange: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - PaddingBottom: Number
      Default: 10
  - PaddingLeft: Number
      Default: 10
  - PaddingRight: Number
      Default: 10
  - PaddingTop: Number
      Default: 10
  - PressedBorderColor: Color
      Default: Self.HoverBorderColor
  - PressedColor: Color
      Default: App.Theme.Colors.PrimaryForeground
  - PressedFill: Color
      Default: App.Theme.Colors.Darker30
  - Reset: Boolean
      Default: false
  - SelectionColor: Color
      Default: App.Theme.Colors.PrimaryForeground
  - SelectionFill: Color
      Default: App.Theme.Colors.Primary
  - Size: Number
      Default: 21
  - Strikethrough: Boolean
      Default: false
  - TabIndex: Number
      Default: 0
  - Tooltip: Text
      Default: ""
  - Underline: Boolean
      Default: false
  - Valid: Boolean
      Default: true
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
  - ChevronBackground: Color - Arrière-plan de chevrons
  - ChevronDisabledBackground: Color
  - ChevronDisabledFill: Color
  - ChevronFill: Color - Remplissage de chevrons
  - ChevronHoverBackground: Color
  - ChevronHoverFill: Color
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisabledBorderColor: Color - Couleur de la bordure lorsque l’élément visuel est désactivé.
  - DisabledColor: Color - Couleur de police lorsque l’élément visuel est désactivé.
  - DisabledFill: Color - Couleur de remplissage lorsque l’élément visuel est désactivé.
  - DisplayFields: Number - Les valeurs de champ à afficher pour votre recherche.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - Height: Number - Hauteur de l’objet visuel.
  - HoverBorderColor: Color - Couleur de bordure lors du passage sur l’élément visuel.
  - HoverColor: Color - Couleur de la police au pointage sur un élément visuel.
  - HoverFill: Color - Couleur de remplissage au pointage sur un élément visuel.
  - Italic: Boolean - Affichez le texte à l’aide du style de police italique
  - Items: Table
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - PressedBorderColor: Color - Couleur de bordure lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedColor: Color - Couleur de police lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedFill: Color - Couleur de remplissage lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - Selected: Record
  - SelectedText: Record
  - SelectionColor: Color - Couleur de texte de l’élément sélectionné.
  - SelectionFill: Color - Couleur d’arrière-plan de l’élément sélectionné.
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - Strikethrough: Boolean - Affichez le texte à l’aide du style de police barré
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Underline: Boolean - Affichez le texte à l’aide du style de police souligné
  - Valid: Boolean - Indique la validité des données.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
