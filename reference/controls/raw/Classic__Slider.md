# Control Classic/Slider
Part of the control family Classic.

Control creation keywords:
```yaml
Control: Classic/Slider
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
      Default: 0
  - ContentLanguage: Text
      Default: ""
  - Default: Number
      Default: 50
  - DisabledBorderColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - FocusedBorderColor: Color
      Default: Self.BorderColor
  - FocusedBorderThickness: Number
      Default: 2
  - HandleActiveFill: Color
      Default: Self.HandleFill
  - HandleFill: Color
      Default: RGBA(255, 255, 255, 1)
  - HandleHoverFill: Color
      Default: Self.HandleFill
  - HandleSize: Number
      Default: 42
  - Height: Number
      Default: 70
  - HoverBorderColor: Color
      Default: ColorFade(Self.BorderColor, 30%)
  - Layout: Enum
      Default: Layout.Horizontal
      Enum name: Layout
      Enum values: Horizontal, Vertical
  - Max: Number
      Default: 100
  - Min: Number
      Default: 0
  - OnChange: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - PressedBorderColor: Color
      Default: ColorFade(Self.BorderColor, -30%)
  - RailFill: Color
      Default: RGBA(128, 130, 133, 1)
  - RailHoverFill: Color
      Default: ColorFade(Self.RailFill, 15%)
  - RailThickness: Number
      Default: 3
  - Reset: Boolean
      Default: false
  - ShowValue: Boolean
      Default: true
  - TabIndex: Number
      Default: 0
  - Tooltip: Text
      Default: ""
  - ValueFill: Color
      Default: App.Theme.Colors.Primary
  - ValueHoverFill: Color
      Default: ColorFade(Self.ValueFill, 15%)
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
      Default: 70
  - LayoutMinWidth: Number
      Default: 560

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
  - DisabledBorderColor: Color - Couleur de la bordure lorsque l’élément visuel est désactivé.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - HandleActiveFill: Color - Couleur de remplissage de la poignée lorsque l’utilisateur clique sur le curseur ou le sélectionne.
  - HandleFill: Color - Couleur de remplissage de la poignée de curseur (ou curseur de défilement).
  - HandleHoverFill: Color - Couleur de remplissage de la poignée au pointage sur le curseur.
  - HandleSize: Number - Taille de la poignée de curseur (ou curseur de défilement).
  - Height: Number - Hauteur de l’objet visuel.
  - HoverBorderColor: Color - Couleur de bordure lors du passage sur l’élément visuel.
  - Layout: Enum - Direction du curseur (horizontale ou verticale).
  - Max: Number - Valeur de curseur maximale.
  - Min: Number - Valeur de curseur minimale.
  - PressedBorderColor: Color - Couleur de bordure lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - RailFill: Color - Couleur de remplissage de la barre non sélectionnée.
  - RailHoverFill: Color
  - RailThickness: Number - Épaisseur du rail.
  - ShowValue: Boolean - Afficher ou masquer l’info-bulle de la valeur lors de l’interaction avec l’élément visuel.
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Value: Number
  - ValueFill: Color - Couleur de remplissage de la barre sélectionnée.
  - ValueHoverFill: Color
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
