# ListBox

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Text | `"1"` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| ItemPaddingLeft | Number | `10` | Marge intérieure gauche de l’élément |
| Items | Table | `ListboxSample` |  |
| Reset | Boolean |  |  |
| SelectMultiple | Boolean | `true` | Permettre à l’utilisateur de sélectionner plusieurs éléments. |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnChange, OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, DisabledSelectionColor, DisabledSelectionFill, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, HoverBorderColor, HoverColor, HoverFill, Italic, LineHeight, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedColor, PressedFill, SelectionColor, SelectionFill, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Selected | Record |  |
| SelectedItems | Table |  |
| SelectedItemsText | Table |  |
| SelectedText | Record |  |
