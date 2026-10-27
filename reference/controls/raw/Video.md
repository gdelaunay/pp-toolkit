# Control Video
Part of the control family Classic.

Control creation keywords:
```yaml
Control: Video
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - AutoStart: Boolean
      Default: false
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - ClosedCaptionsUrl: Hyperlink
  - ContentLanguage: Text
      Default: ""
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Fill: Color
      Default: App.Theme.Colors.Primary
  - FocusedBorderColor: Color
      Default: Self.BorderColor
  - FocusedBorderThickness: Number
      Default: 4
  - Height: Number
      Default: 323
  - Image: Image
  - ImagePosition: Enum
      Default: ImagePosition.Fill
      Enum name: ImagePosition
      Enum values: Center, Fill, Fit, Stretch, Tile
  - Loop: Boolean
      Default: false
  - Media: Media
      Default: SampleVideo
  - OnEnd: Boolean
      Default: false
  - OnPause: Boolean
      Default: false
  - OnStart: Boolean
      Default: false
  - Reset: Boolean
      Default: false
  - ShowControls: Boolean
      Default: true
  - Start: Boolean
      Default: false
  - StartTime: Number
      Default: 0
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
      Default: 323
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
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Duration: Number
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - Height: Number - Hauteur de l’objet visuel.
  - Image: Image - Fichier image ou URL à afficher.
  - ImagePosition: Enum - Modifier le mode d’affichage de l’image dans l’élément visuel.
  - Loop: Boolean - Redémarrer automatiquement la lecture une fois qu'elle est terminée.
  - Paused: Boolean
  - ShowControls: Boolean - Afficher ou masquer les contrôles pour l’interaction avec l’élément visuel.
  - Start: Boolean - Démarrez ou arrêtez la lecture.
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - Time: Number
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
