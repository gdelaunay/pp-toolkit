# Control PowerVirtualAgentsChat
Part of the control family FluentV9.

Control creation keywords:
```yaml
Control: PowerVirtualAgentsChat
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AgentChatBubbleFillColor: Color
      Default: RGBA(241, 240, 240, 1)
  - AgentChatBubbleFontSize: Number
      Default: 14
  - AgentChatBubbleTextColor: Color
      Default: RGBA(0,0,0,1)
  - BotDisplayName: Text
      Default: "My Bot"
  - BotId: Text
      Default: ""
  - ChatHeaderFillColor: Color
      Default: RGBA(56, 96, 178, 1)
  - ChatHeaderTextColor: Color
      Default: RGBA(255, 255, 255, 1)
  - ContentLanguage: Text
      Default: ""
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Height: Number
      Default: 350
  - OnChange: Boolean
      Default: false
  - TabIndex: Number
      Default: 0
  - Tooltip: Text
      Default: ""
  - UserChatBubbleFillColor: Color
      Default: RGBA(241, 240, 240, 1)
  - UserChatBubbleFontSize: Number
      Default: 14
  - UserChatBubbleTextColor: Color
      Default: RGBA(0,0,0,1)
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 350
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
      Default: 350
  - LayoutMinWidth: Number
      Default: 350

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Height: Number - Hauteur de l’objet visuel.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
