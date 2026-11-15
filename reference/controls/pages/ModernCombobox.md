# ModernCombobox

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AccessibleLabel | Text |  |
| AllowExternalSelectedItems | Boolean | `true` |
| DefaultSelectedItems | Table |  |
| DelayOutput | Boolean |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| InputTextPlaceholder | Text | `"Rechercher des éléments"` |
| IsSearchable | Boolean | `true` |
| ItemDisplayText | Text | `ThisItem.Value1` |
| Items | Table | `ComboBoxSample` |
| MultiValueDelimiter | Text | `", "` |
| Required | Boolean |  |
| SelectMultiple | Boolean | `true` |
| ValidationState | ValidationState : Error, None | `ValidationState.None` |

## Événements

OnChange

## Apparence

Appearance, BasePaletteColor, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, Fill, Font, FontWeight, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, RadiusBottomLeft, RadiusBottomRight, RadiusTopLeft, RadiusTopRight, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| SearchText | Text |
| Selected | Record |
| SelectedItems | Table |
