# Control GroupContainer
Part of the control family Classic.

Control creation keywords:
```yaml
Control: GroupContainer
Variant: <variant name> # (required) see below for the list of variants
```

Containment:
- Declared nesting: supports=True, replicates=False
- YAML children supported: True; Canvas Component descendants supported: True
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

The `Variant` keyword is required and must be one of the following:
- `AutoLayout`
- `GridLayout`
- `ManualLayout`

Input Properties:
  - BorderColor: Color
      Default: RGBA(0, 0, 0, 1)
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - ContentLanguage: Text
      Default: ""
  - DropShadow: Enum
      Default: DropShadow.Light
      Enum name: DropShadow
      Enum values: Bold, ExtraBold, Light, None, Regular, Semibold, Semilight
  - EnableChildFocus: Boolean
      Default: true
  - Fill: Color
      Default: RGBA(0, 0, 0, 0)
  - Height: Number
      Default: 225
  - RadiusBottomLeft: Number
      Default: 4
  - RadiusBottomRight: Number
      Default: 4
  - RadiusTopLeft: Number
      Default: 4
  - RadiusTopRight: Number
      Default: 4
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 500
  - X: Number
      Default: 0
  - Y: Number
      Default: 0

Additional input properties for variant `AutoLayout`:
  - LayoutAlignItems: Enum
      Default: LayoutAlignItems.Start
      Enum name: LayoutAlignItems
      Enum values: Center, End, Start, Stretch
  - LayoutDirection: Enum
      Default: LayoutDirection.Horizontal
      Required: true
      Enum name: LayoutDirection
      Enum values: Horizontal, Vertical
  - LayoutGap: Number
      Default: 0
  - LayoutJustifyContent: Enum
      Default: LayoutJustifyContent.Start
      Enum name: LayoutJustifyContent
      Enum values: Center, End, SpaceBetween, Start
  - LayoutOverflowX: Enum
      Default: LayoutOverflow.Hide
      Enum name: LayoutOverflow
      Enum values: Hide, Scroll
  - LayoutOverflowY: Enum
      Default: LayoutOverflow.Hide
      Enum name: LayoutOverflow
      Enum values: Hide, Scroll
  - LayoutWrap: Boolean
      Default: false
  - PaddingBottom: Number
      Default: 0
  - PaddingLeft: Number
      Default: 0
  - PaddingRight: Number
      Default: 0
  - PaddingTop: Number
      Default: 0

Additional input properties for variant `GridLayout`:
  - ChildTabPriority: Boolean
      Default: true
  - LayoutGap: Number
      Default: 8
  - LayoutGridColumnMinWidth: Number
      Default: 0
  - LayoutGridColumns: Number
      Default: 4
  - LayoutGridRowMinHeight: Number
      Default: 0
  - LayoutGridRows: Number
      Default: 2
  - LayoutOverflowX: Enum
      Default: LayoutOverflow.Hide
      Enum name: LayoutOverflow
      Enum values: Hide, Scroll
  - LayoutOverflowY: Enum
      Default: LayoutOverflow.Hide
      Enum name: LayoutOverflow
      Enum values: Hide, Scroll
  - PaddingBottom: Number
      Default: 8
  - PaddingLeft: Number
      Default: 8
  - PaddingRight: Number
      Default: 8
  - PaddingTop: Number
      Default: 8

Additional input properties for variant `ManualLayout`:
  - ChildTabPriority: Boolean
      Default: true
  - PaddingBottom: Number
      Default: 0
  - PaddingLeft: Number
      Default: 0
  - PaddingRight: Number
      Default: 0
  - PaddingTop: Number
      Default: 0

Additional input properties if a child of a Vertical or Horizontal GroupContainer:
  - AlignInContainer: Enum
      Default: AlignInContainer.Stretch
      Enum name: AlignInContainer
      Enum values: Center, End, SetByContainer, Start, Stretch
  - FillPortions: Number
      Default: 1
  - LayoutMaxHeight: Number
      Default: 0
  - LayoutMaxWidth: Number
      Default: 0
  - LayoutMinHeight: Number
      Default: 112
  - LayoutMinWidth: Number
      Default: 250

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - ChildTabPriority: Boolean - Lorsque cette option est activée, les taquets de tabulation passent par chaque contrôle enfant avant de passer aux contrôles frères. Lorsqu’elle est désactivée, seule la position relative des contrôles est utilisée pour déterminer les taquets de tabulation et l’ordre peut entrer et sortir du contrôle plusieurs fois. La définition de la propriété TabIndex sur une valeur supérieure à 0 a priorité sur les deux comportements.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DropShadow: Enum - Ajoute un effet d’ombre autour du contrôle
  - EnableChildFocus: Boolean - Active les taquets de tabulation dans le contrôle. Lorsqu’ils sont désactivés, les contrôles enfants se comportent comme si leur valeur TabIndex était égale à -1.
  - Fill: Color - Couleur d’arrière-plan de l’élément visuel.
  - Height: Number - Hauteur de l’objet visuel.
  - LayoutGridColumnMinWidth: Number - Largeur minimale de ce contrôle dans la grille de disposition
  - LayoutGridColumns: Number - Colonnes
  - LayoutGridRowMinHeight: Number - Hauteur minimale de ce contrôle dans la grille de disposition
  - LayoutGridRows: Number - CommonProperties_LayoutGridRows_Tooltip
  - PaddingBottom: Number - Espace entre le bas de l’élément visuel et le contenu intérieur.
  - PaddingLeft: Number - Espace entre le côté gauche de l’élément visuel et le contenu intérieur.
  - PaddingRight: Number - Espace entre le côté droit de l’élément visuel et le contenu intérieur.
  - PaddingTop: Number - Espace entre le haut de l’élément visuel et le contenu intérieur.
  - RadiusBottomLeft: Number
  - RadiusBottomRight: Number
  - RadiusTopLeft: Number
  - RadiusTopRight: Number
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
