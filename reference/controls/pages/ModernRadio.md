# ModernRadio

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Record |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| ItemDisplayText | Text | `ThisItem.Value` |  |
| Items | Table | `RadioSample` |  |
| Layout | OptionLayout : Horizontal, HorizontalStacked, Vertical | `OptionLayout.Vertical` | Orientation de la disposition de l'élément (horizontale ou verticale). |
| RadioSize | Number | `14` | Taille des cases d’option. |
| Required | Boolean |  |  |

## Événements

OnChange

## Apparence

BasePaletteColor, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledColor, Fill, Font, FontWeight, Italic, LineHeight, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, RadioBackgroundFill, RadioBorderColor, RadioSelectionFill, RadiusBottomLeft, RadiusBottomRight, RadiusTopLeft, RadiusTopRight, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Selected | Record |  |
