# Control Header
Part of the control family FluentV9.

Control creation keywords:
```yaml
Control: Header
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - Align: Enum
      Default: ""
      Enum name: Align
      Enum values: Center, Justify, Left, Right
  - BasePaletteColor: Color
  - BorderColor: Color
  - BorderRadiusBottomLeft: Number
  - BorderRadiusBottomRight: Number
  - BorderRadiusTopLeft: Number
  - BorderRadiusTopRight: Number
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
  - Fill: Color
  - Font: Enum
      Default: ""
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontColor: Color
  - Height: Number
      Default: 75
  - IsLogoVisible: Boolean
      Default: true
  - IsProfilePictureVisible: Boolean
      Default: true
  - IsTitleVisible: Boolean
      Default: true
  - Logo: Record
  - LogoMaxHeight: Number
      Default: 70
  - LogoTooltip: Text
      Default: "L’image du logo"
  - OnSelectLogo: Boolean
      Default: false
  - PaddingBottom: Number
  - PaddingLeft: Number
  - PaddingRight: Number
  - PaddingTop: Number
  - Style: Enum
      Default: "Primary"
      Enum name: Header.Style
      Enum values: Light, Neutral, Primary
  - Title: Text
      Default: App.ActiveScreen.Name
  - TitleFontSize: Number
      Default: 20
  - TitleRole: Text
      Default: ""
  - UserEmail: Text
      Default: User().Email
  - UserImage: Record
      Default: User().Image
  - UserImageAltText: Text
      Default: User().FullName &" profile picture"
  - UserName: Text
      Default: User().FullName
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: Parent.Width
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
      Default: 75
  - LayoutMinWidth: Number
      Default: Parent.Width

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Height: Number - Hauteur de l’objet visuel.
  - Logo: Record - L’image du logo du contrôle
  - UserImage: Record - L’image du profil de l’utilisateur
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
