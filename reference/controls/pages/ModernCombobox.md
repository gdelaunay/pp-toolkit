# ModernCombobox

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| AllowExternalSelectedItems | Boolean | `true` |  |
| DefaultSelectedItems | Table |  |  |
| DelayOutput | Boolean |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| InputTextPlaceholder | Text | `"Rechercher des éléments"` | Texte à afficher dans la zone de liste déroulante consultable c |
| IsSearchable | Boolean | `true` |  |
| ItemDisplayText | Text | `ThisItem.Value1` |  |
| Items | Table | `ComboBoxSample` |  |
| MultiValueDelimiter | Text | `", "` | Texte servant à séparer les valeurs d'éléments sélectionnées lorsque le DisplayMode du contrôle est défini sur Afficher. |
| Required | Boolean |  |  |
| SelectMultiple | Boolean | `true` |  |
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
| SearchText | Text | Recherchez du texte pour filtrer les éléments. |
| Selected | Record |  |
| SelectedItems | Table |  |
