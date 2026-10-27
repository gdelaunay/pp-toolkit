# Control ModernAttachments
Part of the control family React.

Control creation keywords:
```yaml
Control: ModernAttachments
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AcceptedFileTypes: Table
  - AccessibleLabel: Text
      Default: ""
  - BasePaletteColor: Color
  - BorderColor: Color
  - BorderStyle: Enum
      Default: ""
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
  - ContentLanguage: Text
      Default: ""
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DropShadow: Enum
      Default: DropShadow.Regular
      Enum name: DropShadow
      Enum values: Bold, ExtraBold, Light, None, Regular, Semibold, Semilight
  - DropZoneText: Text
      Default: "Faites glisser les fichiers ici ou cliquez pour parcourir"
  - Fill: Color
  - Font: Enum
      Default: ""
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - Height: Number
      Default: 300
  - Items: Table (Attachment)
  - MaxAttachments: Number
      Default: 10
  - MaxAttachmentSize: Number
      Default: 10
  - MaxAttachmentsText: Text
      Default: "Nombre maximal de pièces jointes atteint"
  - NoAttachmentsText: Text
      Default: "Aucune pièce jointe"
  - OnAddFile: Boolean
      Default: false
  - OnError: Boolean
      Default: false
  - OnRemoveFile: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - OnUndoRemoveFile: Boolean
      Default: false
  - PaddingBottom: Number
      Default: 8
  - PaddingLeft: Number
      Default: 8
  - PaddingRight: Number
      Default: 8
  - PaddingTop: Number
      Default: 8
  - RadiusBottomLeft: Number
      Default: 12
  - RadiusBottomRight: Number
      Default: 12
  - RadiusTopLeft: Number
      Default: 12
  - RadiusTopRight: Number
      Default: 12
  - ShowFooter: Boolean
      Default: true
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
      Default: 300
  - LayoutMinWidth: Number
      Default: 400

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - Attachments: Table (Attachment)
  - AttachmentsCount: Number
  - BasePaletteColor: Color - Choisissez une palette de couleurs différente de celle du thème.
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - DropShadow: Enum - Ajoute un effet d’ombre autour du contrôle
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - Height: Number - Hauteur de l’objet visuel.
  - IsUploading: Boolean
  - LastAddedFile: Record (Attachment)
  - LastError: Record
  - LastRemovedFile: Record (Attachment)
  - LastSelectedFile: Record (Attachment)
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - RadiusBottomLeft: Number
  - RadiusBottomRight: Number
  - RadiusTopLeft: Number
  - RadiusTopRight: Number
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
