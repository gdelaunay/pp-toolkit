# Classic/Radio

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Text |  | Ligne sélectionnée par défaut. |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Items | Table | `RadioSample` |  |
| Layout | Layout : Horizontal, Vertical | `Layout.Vertical` | Orientation de la disposition de l'élément (horizontale ou verticale). |
| RadioSize | Number | `70` | Taille des cases d’option. |
| Reset | Boolean |  |  |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnChange, OnSelect

## Apparence

Align, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, HoverColor, HoverFill, Italic, LineHeight, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedColor, PressedFill, RadioBackgroundFill, RadioBorderColor, RadioSelectionFill, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Selected | Record |  |
| SelectedText | Record |  |
