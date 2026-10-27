# Control BarChart
Part of the control family Classic.

Control creation keywords:
```yaml
Control: BarChart
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - BorderColor: Color
      Default: RGBA(0, 0, 0, 1)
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
  - DisabledBorderColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Font: Enum
      Default: Font.'Open Sans'
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - GridStyle: Enum
      Default: GridStyle.XOnly
      Enum name: GridStyle
      Enum values: All, None, XOnly, YOnly
  - Height: Number
      Default: 400
  - HoverBorderColor: Color
      Default: ColorFade(Self.BorderColor, 30%)
  - ItemColorSet: Table
      Default: [RGBA(49, 130, 93, 1),RGBA(48,166,103, 1), RGBA(94,193,108,1), RGBA(246,199,144,1), RGBA(247,199,114,1), RGBA(247,180,91,1), RGBA(246,143,100,1), RGBA(212,96,104,1), RGBA(148, 110, 176, 1), RGBA(118, 154, 204, 1), RGBA(96, 197, 234, 1)]
  - Items: Table
      Default: ColumnChartSample
  - ItemsGap: Number
      Default: 0
  - Markers: Boolean
      Default: true
  - MarkerSuffix: Text
  - MinimumBarWidth: Number
      Default: 25
  - NumberOfSeries: Number
      Default: 1
  - OnSelect: Boolean
      Default: false
  - PaddingBottom: Number
      Default: 0
  - PaddingLeft: Number
      Default: 50
  - PaddingRight: Number
      Default: 50
  - PaddingTop: Number
      Default: 0
  - PressedBorderColor: Color
      Default: ColorFade(Self.BorderColor, -30%)
  - SeriesAxisMax: Number
  - SeriesAxisMin: Number
  - Size: Number
      Default: 10
  - TabIndex: Number
      Default: 0
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 400
  - X: Number
      Default: 0
  - XLabelAngle: Number
      Default: 60
  - Y: Number
      Default: 0
  - YLabelAngle: Number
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
      Default: 400
  - LayoutMinWidth: Number
      Default: 400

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
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - Height: Number - Hauteur de l’objet visuel.
  - HoverBorderColor: Color - Couleur de bordure lors du passage sur l’élément visuel.
  - ItemColorSet: Table - Jeu de couleurs de l’élément graphique.
  - ItemsGap: Number - Espace horizontal entre les séries.
  - Markers: Boolean - Afficher les marqueurs de données.
  - MarkerSuffix: Text
  - MinimumBarWidth: Number - Largeur minimale des colonnes de graphique.
  - NumberOfSeries: Number - Nombre de séries à afficher sur le graphique.
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - PressedBorderColor: Color - Couleur de bordure lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - Selected: Record
  - SelectedItems: Table
  - SeriesAxisMax: Number - Valeur maximale de l’axe Y (en cas d’orientation verticale) ou de l’axe X (en cas d’orientation horizontale). Si aucune valeur n’est spécifiée, s’adapte automatiquement en fonction des données.
  - SeriesAxisMin: Number - Valeur minimale de l’axe Y (en cas d’orientation verticale) ou de l’axe X (en cas d’orientation horizontale). Si aucune valeur n’est spécifiée, s’adapte automatiquement en fonction des données.
  - SeriesLabels: Table
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - XLabelAngle: Number - Angle du texte sur l’axe X.
  - Y: Number - Position verticale de la valeur.
  - YLabelAngle: Number - Angle du texte sur l’axe Y.
