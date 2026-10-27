# Control RichTextEditor
Part of the control family Classic.

Control creation keywords:
```yaml
Control: RichTextEditor
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
- Supported immediate parents: DataCard, GroupContainer, Screen, TypedDataCard, unresolved internal template: component
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - ContentLanguage: Text
      Default: ""
  - Default: Text
      Default: "Entrez du <strong>texte enrichi</strong> ici."
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - EnableSpellCheck: Boolean
      Default: true
  - Height: Number
      Default: 222
  - OnChange: Boolean
      Default: false
  - Size: Number
      Default: 24
  - TabIndex: Number
      Default: 0
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 579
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
      Default: 222
  - LayoutMinWidth: Number
      Default: 579

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - EnableSpellCheck: Boolean - Activez/désactivez la vérification orthographique.
  - Height: Number - Hauteur de l’objet visuel.
  - HtmlText: Text
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
