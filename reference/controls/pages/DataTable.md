# DataTable

Famille : Classiques.

> Do not use DataTable unless it's already present in this app. Use the updated ModernDataGrid instead for any new instances in this app.

Contient des contrôles enfants : DataTableColumn.

Parents permis : DataCard, GroupContainer, Screen, TypedDataCard.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| HeadingFont | Font : Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, … | `App.Theme.Font` | Police de titre du contrôle Table de données |
| HeadingFontWeight | FontWeight : Bold, Lighter, Normal, Semibold | `FontWeight.Normal` | Épaisseur de la police de titre du contrôle Table de données |
| HeadingSize | Number | `21` | Taille de police de titre du contrôle Table de données |
| Items | Table |  |  |
| NoDataText | Text | `"Nous n’avons trouvé aucune donnée à afficher pour l’instant"` | Message à afficher quand le contrôle Table de données ne contient aucune donnée |

## Apparence

BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, Fill, Font, FontWeight, HeadingColor, HeadingFill, HoverColor, HoverFill, SelectedColor, SelectedFill, Size

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Selected | Record |  |
