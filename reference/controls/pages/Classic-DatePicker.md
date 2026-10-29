# Classic/DatePicker

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| DateTimeZone | DateTimeZone : Local, UTC | `DateTimeZone.Local` |  |
| DefaultDate | DateTime | `Today()` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| EndYear | Number | `2050` |  |
| Format | Text | `DateTimeFormat.ShortDate` | Format de date que la zone de texte du sélecteur de dates utilise |
| InputTextPlaceholder | Text | `If(IsBlank(Self.SelectedDate), Text(Date(2001,12,31), Self.Format, Self.Language))` | Texte d’instruction affiché à l’intention de l’utilisateur lorsque la valeur est vide. |
| IsEditable | Boolean |  | Indique si la date peut être définie en tapant directement dans la zone de texte. |
| Language | Text |  | Langage que la zone de texte du sélecteur de dates utilise |
| Reset | Boolean |  |  |
| StartOfWeek | StartOfWeek : Friday, Monday, MondayZero, Saturday, Sunday, Thursday, Tuesday, Wednesday | `StartOfWeek.Sunday` |  |
| StartYear | Number | `1970` |  |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnChange, OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, IconBackground, IconFill, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, Size

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| SelectedDate | Date |  |
