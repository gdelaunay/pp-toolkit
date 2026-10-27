# Control IoTDeviceManager
Part of the control family FluentV9.

Control creation keywords:
```yaml
Control: IoTDeviceManager
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AutoRefresh: Boolean
      Default: true
  - AutoRefreshMinutes: Number
      Default: 2
  - ButtonBorderColor: Color
      Default: RGBA(0,120,212,1)
  - ButtonDisabledBorderColor: Color
      Default: RGBA(244,244,244,1)
  - ButtonDisabledFillColor: Color
      Default: RGBA(244,244,244,1)
  - ButtonDisabledTextColor: Color
      Default: RGBA(166,166,166,1)
  - ButtonFillColor: Color
      Default: RGBA(0, 120, 212, 1)
  - ButtonHoverBorderColor: Color
      Default: RGBA(0,120,212,1)
  - ButtonHoverFillColor: Color
      Default: RGBA(0,108,190,1)
  - ButtonHoverTextColor: Color
      Default: RGBA(255,255,255,1)
  - ButtonPressedBorderColor: Color
      Default: RGBA(0,60,106,1)
  - ButtonPressedFillColor: Color
      Default: RGBA(0,84,148,1)
  - ButtonPressedTextColor: Color
      Default: RGBA(255,255,255,1)
  - ButtonTextColor: Color
      Default: RGBA(255,255,255,1)
  - Columns: Number
      Default: 1
  - ContentLanguage: Text
      Default: ""
  - DefaultDeviceID: Text
      Default: ""
  - DeviceID: Text
      Default: ""
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Font: Enum
      Default: "'Segoe UI', 'Open Sans', sans-serif"
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontSize: Number
      Default: 13
  - Height: Number
      Default: 400
  - IoTCentralApplicationID: Text
      Default: ""
  - Layout: Enum
      Default: "Vertical"
      Enum name: IoTDeviceManager.Layout
      Enum values: Horizontal, Vertical
  - OnChange: Boolean
      Default: false
  - OnCommandRun: Boolean
      Default: false
  - OnDataRefresh: Boolean
      Default: false
  - SectionHeaderFontSize: Number
      Default: 16
  - ShowCommands: Boolean
      Default: true
  - ShowDetails: Boolean
      Default: true
  - ShowProperties: Boolean
      Default: true
  - ShowRefreshButton: Boolean
      Default: true
  - ShowSectionHeaders: Boolean
      Default: true
  - ShowTelemetry: Boolean
      Default: true
  - SnapToColumns: Boolean
      Default: false
  - TabIndex: Number
      Default: 0
  - TextColor: Text
      Default: "RGBA(0,0,0,1)"
  - Tooltip: Text
      Default: ""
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
  - Commands: Record - Commandes de l’appareil présenté
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - Details: Record - Détails de l’appareil présenté
  - DeviceID: Text - Définit l’ID d’appareil du contenu présenté
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Height: Number - Hauteur de l’objet visuel.
  - LastCommandResponse: Text - Valeur de réponse de la dernière commande exécutée
  - LastCommandRun: Text - Nom de la dernière commande exécutée
  - Properties: Record - Propriétés de l’appareil présenté
  - Telemetry: Record - Télémétrie de l’appareil présenté
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
