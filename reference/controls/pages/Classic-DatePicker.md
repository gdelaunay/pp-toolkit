# Classic/DatePicker

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AccessibleLabel | Text |  |
| DateTimeZone | DateTimeZone : Local, UTC | `DateTimeZone.Local` |
| DefaultDate | DateTime | `Today()` |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| EndYear | Number | `2050` |
| Format | Text | `DateTimeFormat.ShortDate` |
| InputTextPlaceholder | Text | `If(IsBlank(Self.SelectedDate), Text(Date(2001,12,31), Self.Format, Self.Language))` |
| IsEditable | Boolean |  |
| Language | Text |  |
| Reset | Boolean |  |
| StartOfWeek | StartOfWeek : Friday, Monday, MondayZero, Saturday, Sunday, Thursday, Tuesday, Wednesday | `StartOfWeek.Sunday` |
| StartYear | Number | `1970` |
| TabIndex | Number |  |
| Tooltip | Text |  |

## Événements

OnChange, OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, IconBackground, IconFill, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, Size

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| SelectedDate | Date |
