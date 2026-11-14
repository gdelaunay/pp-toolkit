# Form

Famille : Classiques.

`Variant` (facultatif) : `Classic`, `Modern`.

Contient des contrôles enfants : DataCard, TypedDataCard (répétés pour chaque élément).

Parents permis : GroupContainer, Screen.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AcceptsFocus | Boolean |  |
| DataSource | Table |  |
| DefaultMode | FormMode : Edit, New, View | `FormMode.Edit` |
| Item | Record |  |
| NumberOfColumns | Number | `1` |
| SnapToColumns | Boolean | `true` |

## Événements

OnFailure, OnReset, OnSuccess

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, Fill, FocusedBorderColor, FocusedBorderThickness

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| DisplayMode | Enum |
| Error | Text |
| ErrorKind | Enum |
| LastSubmit | Record |
| Mode | Enum |
| Unsaved | Boolean |
| Updates | Record |
| Valid | Boolean |
