# Classic/ComboBox

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Record |  |  |
| DefaultSelectedItems | Table |  |  |
| DisplayFields | Table | `["Value1"]` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| InputTextPlaceholder | Text | `"Rechercher des éléments"` |  |
| IsSearchable | Boolean | `true` |  |
| Items | Table | `ComboBoxSample` |  |
| MultiValueDelimiter | Text | `", "` |  |
| NoSelectionText | Text |  |  |
| Reset | Boolean |  |  |
| SearchFields | Table | `["Value1"]` |  |
| SelectMultiple | Boolean | `true` |  |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnChange, OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, ChevronBackground, ChevronDisabledBackground, ChevronDisabledFill, ChevronFill, ChevronHoverBackground, ChevronHoverFill, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, HoverBorderColor, HoverColor, HoverFill, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedColor, PressedFill, SelectionColor, SelectionFill, SelectionTagColor, SelectionTagFill, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| NavigateItem | Record | Valeur de l'élément sur lequel l'utilisateur a cliqué lors de la navigation. |
| SearchText | Text | Recherchez du texte pour filtrer les éléments. |
| Selected | Record |  |
| SelectedItems | Table |  |
