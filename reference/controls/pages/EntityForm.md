# EntityForm

Famille : Classiques.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| DataSource | Table |  |
| Item | Record |  |
| Pattern | FormPattern : CardList, Details, List, None | `FormPattern.None` |
| SelectableFields | Record |  |

## Événements

OnFailure, OnFieldSelect, OnSuccess

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, DisabledTextColor, Fill, Font, FontWeight, InputBackgroundColor, InputTextColor, PrimaryColor1, PrimaryColor2, PrimaryColor3, TextColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| Mode | Enum |
| Selected | Record |
| SelectedField | Record |
| Unsaved | Boolean |
