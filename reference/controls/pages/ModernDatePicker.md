# ModernDatePicker

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AccessibleLabel | Text |  |
| DateTimeZone | DateTimeZone : Local, UTC | `DateTimeZone.Local` |
| DefaultDate | Date |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| EndDate | Date | `Date(Year(Today())+100, 12, 31)` |
| Format | DatePickerFormat : LongAbbreviated, Short, YearMonth | `DatePickerFormat.LongAbbreviated` |
| IsEditable | Boolean |  |
| Placeholder | Text | `"Sélectionnez une date"` |
| StartDate | Date | `Date(1900, 1, 1)` |
| StartOfWeek | StartOfWeek : Friday, Monday, MondayZero, Saturday, Sunday, Thursday, Tuesday, Wednesday | `StartOfWeek.Sunday` |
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
| SelectedDate | Date |
