# Timer

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AutoPause | Boolean | `true` |
| AutoStart | Boolean |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| Duration | Number | `60000` |
| Repeat | Boolean |  |
| Reset | Boolean |  |
| Start | Boolean |  |
| TabIndex | Number |  |
| Text | Text | `Text(Time(0, 0, Self.Value/1000), "hh:mm:ss")` |
| Tooltip | Text |  |

## Événements

OnSelect, OnTimerEnd, OnTimerStart

## Apparence

Align, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, HoverBorderColor, HoverColor, HoverFill, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedColor, PressedFill, RadiusBottomLeft, RadiusBottomRight, RadiusTopLeft, RadiusTopRight, Size, Strikethrough, Underline, VerticalAlign

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| Value | Number |
