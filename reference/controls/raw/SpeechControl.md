# Control SpeechControl
Part of the control family Classic.

Control creation keywords:
```yaml
Control: SpeechControl
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - BorderColor: Color
      Default: ColorFade(Self.Fill, -15%)
  - BorderStyle: Enum
      Default: BorderStyle.None
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - Color: Color
      Default: Color.White
  - ContentLanguage: Text
      Default: ""
  - DisabledBorderColor: Color
      Default: RGBA(56, 56, 56, 1)
  - DisabledColor: Color
      Default: RGBA(186, 186, 186, 1)
  - DisabledFill: Color
      Default: RGBA(119, 119, 119, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Fill: Color
      Default: Color.White
  - Font: Enum
      Default: Font.'Open Sans'
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - Height: Number
      Default: 70
  - HoverBorderColor: Color
      Default: ColorFade(Self.BorderColor, 20%)
  - HoverColor: Color
      Default: Self.Color
  - HoverFill: Color
      Default: ColorFade(Self.Fill, 30%)
  - PaddingBottom: Number
      Default: 0
  - PaddingLeft: Number
      Default: 0
  - PaddingRight: Number
      Default: 0
  - PaddingTop: Number
      Default: 0
  - PressedBorderColor: Color
      Default: ColorFade(Self.BorderColor, -20%)
  - PressedColor: Color
      Default: Self.Color
  - PressedFill: Color
      Default: ColorFade(Self.Fill, -30%)
  - RadiusBottomLeft: Number
      Default: 0
  - RadiusBottomRight: Number
      Default: 0
  - RadiusTopLeft: Number
      Default: 0
  - RadiusTopRight: Number
      Default: 0
  - Text: Text
  - Tooltip: Text
      Default: ""
  - VerticalAlign: Enum
      Default: VerticalAlign.Middle
      Enum name: VerticalAlign
      Enum values: Bottom, Middle, Top
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 70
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
      Default: 70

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
  - DisabledBorderColor: Color - Couleur de la bordure lorsque l’élément visuel est désactivé.
  - DisabledColor: Color - Couleur de police lorsque l’élément visuel est désactivé.
  - DisabledFill: Color - Couleur de remplissage lorsque l’élément visuel est désactivé.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - Height: Number - Hauteur de l’objet visuel.
  - HoverBorderColor: Color - Couleur de bordure lors du passage sur l’élément visuel.
  - HoverColor: Color - Couleur de la police au pointage sur un élément visuel.
  - HoverFill: Color - Couleur de remplissage au pointage sur un élément visuel.
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - PressedBorderColor: Color - Couleur de bordure lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedColor: Color - Couleur de police lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedFill: Color - Couleur de remplissage lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - RadiusBottomLeft: Number
  - RadiusBottomRight: Number
  - RadiusTopLeft: Number
  - RadiusTopRight: Number
  - Text: Text - Texte à afficher.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - VerticalAlign: Enum - Modifier l’alignement vertical du texte dans l’élément visuel.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
