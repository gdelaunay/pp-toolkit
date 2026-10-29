# ModernDataGrid

Famille : Modernes.

Contient des contrôles enfants : ModernDataGridColumn.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| AllowExternalSelectedItems | Boolean |  |  |
| DefaultSelectedItems | Table |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Items | Table |  |  |
| Required | Boolean |  |  |
| Searchable | Boolean |  |  |
| SelectMultiple | Boolean | `true` |  |
| ShowAIRowSummary | Boolean |  |  |
| ShowHeaders | Boolean | `true` |  |
| ShowSelector | Boolean | `true` |  |
| Sortable | Boolean | `true` |  |

## Événements

OnChange

## Apparence

BasePaletteColor, Color, ContentLanguage, Font, Size

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| SearchText | Text |  |
| Selected | Record |  |
| SelectedItems | Table |  |
