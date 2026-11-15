# Classic/ComboBox

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AccessibleLabel | Text |  |
| Default | Record |  |
| DefaultSelectedItems | Table |  |
| DisplayFields | Table | `["Value1"]` |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| InputTextPlaceholder | Text | `"Rechercher des éléments"` |
| IsSearchable | Boolean | `true` |
| Items | Table | `ComboBoxSample` |
| MultiValueDelimiter | Text | `", "` |
| NoSelectionText | Text |  |
| Reset | Boolean |  |
| SearchFields | Table | `["Value1"]` |
| SelectMultiple | Boolean | `true` |
| TabIndex | Number |  |
| Tooltip | Text |  |

## Événements

OnChange, OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, ChevronBackground, ChevronDisabledBackground, ChevronDisabledFill, ChevronFill, ChevronHoverBackground, ChevronHoverFill, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, HoverBorderColor, HoverColor, HoverFill, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedColor, PressedFill, SelectionColor, SelectionFill, SelectionTagColor, SelectionTagFill, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| NavigateItem | Record |
| SearchText | Text |
| Selected | Record |
| SelectedItems | Table |
