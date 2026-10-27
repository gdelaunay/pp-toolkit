# Control Toolbar
Part of the control family FluentV9.

Control creation keywords:
```yaml
Control: Toolbar
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: True; Canvas Component descendants supported: False
- Supported immediate children: unresolved internal template: PowerApps_CoreControls_ToolbarTemplate_dataField
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - Alignment: Enum
      Default: "Horizontal"
      Enum name: Toolbar.Alignment
      Enum values: Horizontal, Vertical
  - BasePaletteColor: Color
  - ContentLanguage: Text
      Default: ""
  - DefaultSelectedItems: Table
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Font: Enum
      Default: ""
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontColor: Color
  - FontItalic: Boolean
      Default: false
  - FontSize: Number
      Default: 0
  - FontStrikethrough: Boolean
      Default: false
  - FontUnderline: Boolean
      Default: false
  - FontWeight: Enum
      Default: ""
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Height: Number
      Default: 55
  - ItemAppearance: Text
  - ItemDisabled: Text
  - ItemDisplayName: Text
  - ItemIconName: Text
  - ItemIconStyle: Text
  - ItemKey: Text
  - Items: Table
      Default: Table({ItemKey: "new", ItemDisplayName: "New", ItemIconName: "Add", ItemAppearance: "Primary", ItemIconStyle: "Regular", ItemTooltip: "Add new item"},{ItemKey: "edit", ItemDisplayName: "Edit", ItemIconName: "Edit", ItemAppearance: "Subtle", ItemIconStyle: "Regular"},{ItemKey: "delete", ItemDisplayName: "Delete", ItemIconName: "Delete", ItemDisabled: true, ItemAppearance: "Subtle", ItemIconStyle: "Filled"},{ItemKey: "info", ItemDisplayName: "Info", ItemIconName: "Info", ItemAppearance: "Subtle", ItemIconStyle: "Regular"})
  - ItemTooltip: Text
  - ItemVisible: Text
  - Layout: Enum
      Default: "Icon before"
      Enum name: Toolbar.Layout
      Enum values: IconAbove, IconAfter, IconBefore, IconOnly, TextOnly
  - OnSelect: Boolean
      Default: Switch(Self.Selected.ItemKey,/* Action for Key 'new' */"new",Notify("New clicked"),/* Action for 'edit' */"edit",Notify("Edit clicked"),/* Action for 'delete' */ "delete",Notify("Delete clicked"),/* Action for 'info' */ "info",Notify("Info clicked"), /* Default action */  Notify("Unrecognized button clicked"))
  - Padding: Enum
      Default: "Medium"
      Enum name: Toolbar.Padding
      Enum values: Large, Medium, Small
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 280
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
      Default: 55
  - LayoutMinWidth: Number
      Default: 280

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Height: Number - Hauteur de l’objet visuel.
  - ItemAppearance: Text
  - ItemDisabled: Text
  - ItemDisplayName: Text
  - ItemIconName: Text
  - ItemIconStyle: Text
  - ItemKey: Text
  - ItemTooltip: Text
  - ItemVisible: Text
  - Selected: Record - Éléments : les éléments à afficher dans la barre d’outils.
  - SelectedItems: Table - Éléments : les éléments à afficher dans la barre d’outils.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
