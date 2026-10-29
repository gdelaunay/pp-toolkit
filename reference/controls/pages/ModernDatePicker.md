# ModernDatePicker

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| DateTimeZone | DateTimeZone : Local, UTC | `DateTimeZone.Local` |  |
| DefaultDate | Date |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| EndDate | Date | `Date(Year(Today())+100, 12, 31)` |  |
| Format | DatePickerFormat : LongAbbreviated, Short, YearMonth | `DatePickerFormat.LongAbbreviated` |  |
| IsEditable | Boolean |  |  |
| Placeholder | Text | `"Sélectionnez une date"` | Texte d’instruction affiché lorsqu’aucune date n’est sélectionnée. |
| StartDate | Date | `Date(1900, 1, 1)` |  |
| StartOfWeek | StartOfWeek : Friday, Monday, MondayZero, Saturday, Sunday, Thursday, Tuesday, Wednesday | `StartOfWeek.Sunday` |  |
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
| SelectedDate | Date | Valeur de date actuellement sélectionnée dans le sélecteur de dates |
