# PDFViewer

Famille : Classiques.

Parents permis : Screen.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| Document | Blob | `SamplePdf` |
| FindNext | Boolean |  |
| FindPrevious | Boolean |  |
| FindText | Text |  |
| Page | Number | `1` |
| Password | Text |  |
| ShowControls | Boolean |  |
| ShowPasswordPrompt | Boolean | `true` |
| Tooltip | Text |  |
| Zoom | Number | `Zoom.FitWidth` |

## Événements

OnStateChange

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, DisabledBorderColor, Fill, HoverBorderColor, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| ActualZoom | Number |
| CurrentFindText | Text |
| CurrentPage | Number |
| PageCount | Number |
| PasswordState | Enum |
