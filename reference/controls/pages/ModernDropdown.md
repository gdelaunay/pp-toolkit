# ModernDropdown

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Record |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| ItemDisplayText | Text | `ThisItem.Value1` |  |
| Items | Table | `ComboBoxSample` |  |
| Required | Boolean |  |  |
| ValidationState | ValidationState : Error, None | `ValidationState.None` | État de validation du contrôle d’entrée. Permet d’indiquer des erreurs ou des avertissements à l’utilisateur. |

## Événements

OnChange

## Apparence

Appearance, BasePaletteColor, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, Fill, Font, FontWeight, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, RadiusBottomLeft, RadiusBottomRight, RadiusTopLeft, RadiusTopRight, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Selected | Record |  |
