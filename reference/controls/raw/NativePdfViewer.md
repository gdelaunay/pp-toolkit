# Control NativePdfViewer
Part of the control family React.

Control creation keywords:
```yaml
Control: NativePdfViewer
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - ButtonColor: Color
      Default: RGBA(0, 120, 212, 1)
  - ButtonLabel: Text
      Default: "Ouvrir le PDF"
  - ContentLanguage: Text
      Default: ""
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DocumentTitle: Text
      Default: ""
  - EnableCache: Boolean
      Default: true
  - Height: Number
      Default: 44
  - MaxFileSize: Number
      Default: 50
  - PdfUrl: Text
      Default: ""
  - Tooltip: Text
      Default: ""
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 200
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
      Default: 44
  - LayoutMinWidth: Number
      Default: 200

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - ErrorCode: Text - Code d’erreur pour l’échec le plus récent, ou vide en cas de réussite.
  - Height: Number - Hauteur de l’objet visuel.
  - LastAction: Text - Ce que l’utilisateur a fait avant de fermer la visionneuse : ignoré, partagé ou imprimé.
  - PageCount: Number - Nombre total de pages dans le document ouvert.
  - Status: Text - « inactif », « ok » ou « erreur » pour la tentative la plus récente.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
