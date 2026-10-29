# FormViewer

Famille : Classiques.

`Layout` (obligatoire) : `Vertical`, `Horizontal`.

Contient des contrôles enfants : DataCard, TypedDataCard (répétés pour chaque élément).

Parents permis : GroupContainer, Screen.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AcceptsFocus | Boolean |  | Indique si ce champ peut recevoir le focus clavier. |
| DataSource | Table |  |  |
| Item | Record |  |  |
| NumberOfColumns | Number | `1` |  |
| SnapToColumns | Boolean | `true` |  |

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, Fill, FocusedBorderColor, FocusedBorderThickness

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| DisplayMode | Enum | Mode d'affichage actuel du formulaire |
