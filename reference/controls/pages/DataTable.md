# DataTable

Famille : Classiques.

> Do not use DataTable unless it's already present in this app. Use the updated ModernDataGrid instead for any new instances in this app.

Contient des contrôles enfants : DataTableColumn.

Parents permis : DataCard, GroupContainer, Screen, TypedDataCard.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| HeadingFont | Font : Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, … | `App.Theme.Font` |
| HeadingFontWeight | FontWeight : Bold, Lighter, Normal, Semibold | `FontWeight.Normal` |
| HeadingSize | Number | `21` |
| Items | Table |  |
| NoDataText | Text | `"Nous n’avons trouvé aucune donnée à afficher pour l’instant"` |

## Apparence

BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, Fill, Font, FontWeight, HeadingColor, HeadingFill, HoverColor, HoverFill, SelectedColor, SelectedFill, Size

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| Selected | Record |
