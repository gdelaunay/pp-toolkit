# ModernToggle

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Boolean |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Label | Text | `"Label"` | Texte qui apparaît en regard du bouton bascule. |
| LabelPosition | ToggleLabelPosition : Above, After, Before | `ToggleLabelPosition.After` | Indique si l’étiquette apparaît avant, après ou au-dessus du bouton bascule. |
| ToggleSize | Number | `40` | Taille du commutateur bascule en pixels. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnCheck, OnUncheck

## Apparence

BasePaletteColor, Color, ContentLanguage, Font, FontWeight, Italic, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Checked | Boolean |  |
