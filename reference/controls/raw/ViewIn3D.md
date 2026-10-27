# Control ViewIn3D
Part of the control family MixedReality.

Control creation keywords:
```yaml
Control: ViewIn3D
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: True; Canvas Component descendants supported: False
- Supported immediate children: unresolved internal template: ViewIn3DTemplate_dataField
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AltText: Text
      Default: "Exemple de cube d'objet 3D"
  - BackgroundFill: Color
      Default: RGBA(230, 235, 240, 1)
  - ContentLanguage: Text
      Default: ""
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Height: Number
      Default: 400
  - Items: Table
  - MaxPins: Number
      Default: 1000
  - ObjectDepth: Number
      Default: 0
  - ObjectHeight: Number
      Default: 0
  - ObjectWidth: Number
      Default: 0
  - OnChange: Boolean
      Default: false
  - OnModelLoad: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - PinsX: Text
  - PinsY: Text
  - PinsZ: Text
  - ShowPins: Boolean
      Default: true
  - ShowReset: Boolean
      Default: true
  - Source: Text
      Default: "https://raw.githubusercontent.com/microsoft/experimental-pcf-control-assets/master/default_cube.glb"
  - TabIndex: Number
      Default: 0
  - Tooltip: Text
      Default: ""
  - Units: Enum
      Default: "Meters"
      Enum name: ViewIn3D.Units
      Enum values: 3DViewer_Centimeters, 3DViewer_Feet, 3DViewer_Inches, 3DViewer_Meters
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 400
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
      Default: 400
  - LayoutMinWidth: Number
      Default: 400

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - BackgroundFill: Color - Couleur d’arrière-plan de la visionneuse 3D
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Height: Number - Hauteur de l’objet visuel.
  - ObjectDepth: Number - Profondeur de l’objet 3D (axe Z) ; entrez 0 pour rétablir la dimension d’origine.
  - ObjectHeight: Number - Hauteur de l’objet 3D (axe Y) ; entrez 0 pour rétablir la dimension d’origine.
  - ObjectWidth: Number - Largeur de l’objet 3D (axe X) ; entrez 0 pour rétablir la dimension d’origine.
  - PinsX: Text - Emplacements d’épingle sur l’axe des X dans l’espace des coordonnées 3D
  - PinsY: Text - Emplacements d’épingle sur l’axe des Y dans l’espace des coordonnées 3D
  - PinsZ: Text - Emplacements d’épingle sur l’axe des Z dans l’espace des coordonnées 3D
  - Selected: Record - Source de données pour l’affichage des épingles sur le modèle 3D
  - SelectedItems: Table - Source de données pour l’affichage des épingles sur le modèle 3D
  - ShowPins: Boolean - Active/désactive l’affichage des épingles sur le modèle 3D
  - ShowReset: Boolean - Active/désactive la visibilité du bouton Réinitialiser
  - Source: Text - Source du contenu qui pointe vers l’emplacement où le contenu 3D est hébergé
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
