# Form

Famille : Classiques.

`Variant` (facultatif) : `Classic`, `Modern`.

Contient des contrôles enfants : DataCard, TypedDataCard (répétés pour chaque élément).

Parents permis : GroupContainer, Screen.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AcceptsFocus | Boolean |  | Indique si ce champ peut recevoir le focus clavier. |
| DataSource | Table |  |  |
| DefaultMode | FormMode : Edit, New, View | `FormMode.Edit` |  |
| Item | Record |  |  |
| NumberOfColumns | Number | `1` |  |
| SnapToColumns | Boolean | `true` |  |

## Événements

OnFailure, OnReset, OnSuccess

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
| Error | Text | Message d’erreur |
| ErrorKind | Enum | Type d’erreur |
| LastSubmit | Record | Dernière ligne correctement envoyée. |
| Mode | Enum | Mode actuel du formulaire |
| Unsaved | Boolean | Indique si le formulaire a été modifié |
| Updates | Record |  |
| Valid | Boolean | Indique la validité des données. |
