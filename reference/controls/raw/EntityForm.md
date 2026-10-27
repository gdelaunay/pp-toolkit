# Control EntityForm
Part of the control family Classic.

Control creation keywords:
```yaml
Control: EntityForm
```

Containment:
- Declared nesting: supports=True, replicates=False
- YAML children supported: True; Canvas Component descendants supported: False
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
  - ContentLanguage: Text
      Default: ""
  - DataSource: Table
  - DisabledTextColor: Color
      Default: RGBA(166, 166, 166, 1)
  - Fill: Color
      Default: RGBA(0, 0, 0, 0)
  - Font: Enum
      Default: Font.'Open Sans'
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontWeight: Enum
      Default: FontWeight.Normal
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Height: Number
      Default: 400
  - InputBackgroundColor: Color
      Default: RGBA(255, 255, 255, 1)
  - InputTextColor: Color
      Default: RGBA(0, 0, 0, 1)
  - Item: Record
  - OnFailure: Boolean
      Default: false
  - OnFieldSelect: Boolean
      Default: false
  - OnSuccess: Boolean
      Default: false
  - Pattern: Enum
      Default: FormPattern.None
      Enum name: FormPattern
      Enum values: CardList, Details, List, None
  - PrimaryColor1: Color
      Default: App.Theme.Colors.Primary
  - PrimaryColor2: Color
      Default: App.Theme.Colors.Darker30
  - PrimaryColor3: Color
      Default: App.Theme.Colors.Lighter70
  - SelectableFields: Record
  - TextColor: Color
      Default: RGBA(0, 0, 0, 1)
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 300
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
      Default: 200
  - LayoutMinWidth: Number
      Default: 150

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisabledTextColor: Color - Couleur de thème de texte désactivée pour le contrôle de formulaire d'entité
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - Height: Number - Hauteur de l’objet visuel.
  - InputBackgroundColor: Color - Couleur de thème d'arrière-plan en entrée pour le contrôle de formulaire d'entité
  - InputTextColor: Color - Première couleur de thème de texte en entrée pour le contrôle de formulaire d'entité
  - Mode: Enum - Mode actuel du formulaire
  - PrimaryColor1: Color - Première couleur de thème d'accentuation pour le contrôle de formulaire d'entité
  - PrimaryColor2: Color - Deuxième couleur de thème d'accentuation pour le contrôle de formulaire d'entité
  - PrimaryColor3: Color - Troisième couleur de thème d'accentuation pour le contrôle de formulaire d'entité
  - Selected: Record
  - SelectedField: Record
  - TextColor: Color - Première couleur de thème de texte pour le contrôle de formulaire d'entité
  - Unsaved: Boolean - Indicateur qui détermine l'état Modification en attente du formulaire.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
