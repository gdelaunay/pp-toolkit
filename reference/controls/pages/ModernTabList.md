# ModernTabList

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AccessibleLabel | Text |  |
| Alignment | LayoutDirection : Horizontal, Vertical | `LayoutDirection.Horizontal` |
| Default | Record |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| ItemDisplayText | Text | `ThisItem.Value` |
| Items | Table | `Table({Value: "Article 1"}, {Value: "Article 2"}, {Value: "Élément 3"})` |
| TabSize | TabSize : Large, Medium, Small | `TabSize.Large` |

## Événements

OnChange, OnSelect

## Apparence

Align, Appearance, BasePaletteColor, Color, ContentLanguage, Font, FontWeight, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| Selected | Record |
