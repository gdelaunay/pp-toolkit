# Control Attachments
Part of the control family Classic.

Control creation keywords:
```yaml
Control: Attachments
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - AddAttachmentColor: Color
      Default: Self.Color
  - AddAttachmentText: Text
      Default: "Joindre un fichier"
  - AddedItemColor: Color
      Default: Self.Color
  - AddedItemFill: Color
      Default: RGBA(234, 234, 234, 1)
  - BorderColor: Color
      Default: App.Theme.Colors.Darker40
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 2
  - Color: Color
      Default: RGBA(0, 0, 0, 1)
  - ContentLanguage: Text
      Default: ""
  - Default: Record
  - DisabledBorderColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledFill: Color
      Default: RGBA(244, 244, 244, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - DropTargetBackgroundColor: Color
      Default: RGBA(255, 255, 255, 0.8)
  - DropTargetBorderColor: Color
      Default: RGBA(0, 0, 0, 1)
  - DropTargetBorderStyle: Enum
      Default: BorderStyle.Dotted
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - DropTargetBorderThickness: Number
      Default: 2
  - DropTargetTextColor: Color
      Default: RGBA(0, 0, 0, 1)
  - Fill: Color
      Default: RGBA(255, 255, 255, 1)
  - FocusedBorderColor: Color
      Default: Self.BorderColor
  - FocusedBorderThickness: Number
      Default: 4
  - Font: Enum
      Default: App.Theme.Font
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontWeight: Enum
      Default: FontWeight.Normal
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Height: Number
      Default: 520
  - HoverBorderColor: Color
      Default: ColorFade(Self.BorderColor, 15%)
  - HoverColor: Color
      Default: RGBA(0, 0, 0, 1)
  - HoverFill: Color
      Default: App.Theme.Colors.Lighter70
  - Italic: Boolean
      Default: false
  - ItemColor: Color
      Default: App.Theme.Colors.PrimaryForeground
  - ItemDisabledColor: Color
      Default: Self.DisabledColor
  - ItemDisabledFill: Color
      Default: Self.DisabledFill
  - ItemErrorColor: Color
      Default: RGBA(255, 255, 255, 1)
  - ItemErrorFill: Color
      Default: RGBA(208, 46, 0, 1)
  - ItemFill: Color
      Default: App.Theme.Colors.Primary
  - ItemHoverColor: Color
      Default: RGBA(0, 0, 0, 1)
  - ItemHoverFill: Color
      Default: App.Theme.Colors.Lighter70
  - ItemPressedColor: Color
      Default: Self.PressedColor
  - ItemPressedFill: Color
      Default: Self.PressedFill
  - Items: Table
  - ItemSpacing: Number
      Default: 0
  - MaxAttachments: Number
      Default: 6
  - MaxAttachmentsColor: Color
      Default: Self.Color
  - MaxAttachmentSize: Number
      Default: 10
  - MaxAttachmentsText: Text
      Default: "Le nombre maximal de fichiers est atteint."
  - NoAttachmentsColor: Color
      Default: Self.Color
  - NoAttachmentsText: Text
      Default: "Il n'y a aucun fichier joint."
  - OnAddFile: Boolean
      Default: false
  - OnRemoveFile: Boolean
      Default: false
  - OnUndoRemoveFile: Boolean
      Default: false
  - PaddingBottom: Number
      Default: 0
  - PaddingLeft: Number
      Default: 0
  - PaddingRight: Number
      Default: 0
  - PaddingTop: Number
      Default: 0
  - PressedBorderColor: Color
      Default: Self.HoverBorderColor
  - PressedColor: Color
      Default: App.Theme.Colors.PrimaryForeground
  - PressedFill: Color
      Default: App.Theme.Colors.Darker30
  - RemovedItemColor: Color
      Default: Self.Color
  - RemovedItemFill: Color
      Default: RGBA(234, 234, 234, 1)
  - Reset: Boolean
      Default: false
  - Size: Number
      Default: 21
  - Strikethrough: Boolean
      Default: false
  - TabIndex: Number
      Default: 0
  - Tooltip: Text
      Default: ""
  - Underline: Boolean
      Default: false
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
      Default: 520
  - LayoutMinWidth: Number
      Default: 575

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - AddAttachmentColor: Color - Couleur du texte du bouton qui ajoute une pièce jointe.
  - AddAttachmentText: Text - Légende du bouton qui ajoute une pièce jointe.
  - AddedItemColor: Color - Couleur de texte d'une pièce jointe ajoutée.
  - AddedItemFill: Color - Couleur d'arrière-plan d'une pièce jointe ajoutée.
  - Attachments: Table
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - Color: Color - Couleur de police du texte du contrôle
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisabledBorderColor: Color - Couleur de la bordure lorsque l’élément visuel est désactivé.
  - DisabledColor: Color - Couleur de police lorsque l’élément visuel est désactivé.
  - DisabledFill: Color - Couleur de remplissage lorsque l’élément visuel est désactivé.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - DropTargetBackgroundColor: Color - Couleur d’arrière-plan cible de dépose au moment du glissement sur la zone de dépose
  - DropTargetBorderColor: Color - Couleur des bordures visuelles cibles de dépose
  - DropTargetBorderStyle: Enum
  - DropTargetBorderThickness: Number - Épaisseur ou largeur des bordures visuelles cibles de dépose.
  - DropTargetTextColor: Color - Couleur du texte cible de dépose au moment du glissement sur la zone de dépose
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - FocusedBorderColor: Color - Couleur des bordures de visuel actives.
  - FocusedBorderThickness: Number - Permet de régler l'épaisseur ou la largeur des bordures d'une cellule active.
  - Font: Enum - Nom de la famille de polices dans laquelle le texte apparaît
  - FontWeight: Enum - Affichez le texte à l’aide des épaisseurs de police sélectionnées
  - Height: Number - Hauteur de l’objet visuel.
  - HoverBorderColor: Color - Couleur de bordure lors du passage sur l’élément visuel.
  - HoverColor: Color - Couleur de la police au pointage sur un élément visuel.
  - HoverFill: Color - Couleur de remplissage au pointage sur un élément visuel.
  - Italic: Boolean - Affichez le texte à l’aide du style de police italique
  - ItemColor: Color - Couleur de texte d'une pièce jointe existante.
  - ItemDisabledColor: Color - Couleur de texte d'une pièce jointe désactivée.
  - ItemDisabledFill: Color - Couleur d'arrière-plan d'une pièce jointe désactivée.
  - ItemErrorColor: Color - Couleur de premier plan d'une pièce jointe qui a rencontré une erreur.
  - ItemErrorFill: Color - Couleur d'arrière-plan d'une pièce jointe qui a rencontré une erreur.
  - ItemFill: Color - Couleur d'arrière-plan d'une pièce jointe existante.
  - ItemHoverColor: Color - Couleur de texte d'une pièce jointe existante au passage de la souris.
  - ItemHoverFill: Color - Couleur d'arrière-plan d'une pièce jointe existante au passage de la souris.
  - ItemPressedColor: Color - Couleur de texte d'une pièce jointe existante lorsque cette dernière est sélectionnée.
  - ItemPressedFill: Color - Couleur d'arrière-plan d'une pièce jointe existante lorsque cette dernière est sélectionnée.
  - MaxAttachments: Number - Nombre maximal de pièces jointes autorisé.
  - MaxAttachmentsColor: Color - Couleur du texte affiché quand le nombre maximal de fichiers joints a été atteint.
  - MaxAttachmentSize: Number - Taille maximale d'un fichier que l'utilisateur peut charger, en mégaoctets.
  - MaxAttachmentsText: Text - Texte à afficher quand le nombre maximal de fichiers joints a été atteint.
  - NoAttachmentsColor: Color - Couleur du texte affiché en l'absence de fichier joint.
  - NoAttachmentsText: Text - Texte à afficher en l'absence de fichier joint.
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - PressedBorderColor: Color - Couleur de bordure lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedColor: Color - Couleur de police lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - PressedFill: Color - Couleur de remplissage lorsque l’utilisateur clique sur l’élément visuel ou le sélectionne.
  - RemovedItemColor: Color - Couleur de texte d'une pièce jointe supprimée.
  - RemovedItemFill: Color - Couleur d'arrière-plan d'une pièce jointe supprimée.
  - Size: Number - Affichez le texte à l’aide des tailles de police sélectionnées
  - Strikethrough: Boolean - Affichez le texte à l’aide du style de police barré
  - TabIndex: Number - Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - Underline: Boolean - Affichez le texte à l’aide du style de police souligné
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
