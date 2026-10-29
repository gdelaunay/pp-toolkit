# Toolbar

Famille : Fluent V9.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  |  |
| Alignment | Toolbar.Alignment : Horizontal, Vertical | `"Horizontal"` |  |
| DefaultSelectedItems | Table |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| ItemAppearance | Text |  |  |
| ItemDisabled | Text |  |  |
| ItemDisplayName | Text |  |  |
| ItemIconName | Text |  |  |
| ItemIconStyle | Text |  |  |
| ItemKey | Text |  |  |
| Items | Table | `Table({ItemKey: "new", ItemDisplayName: "New", ItemIconName: "Add", ItemAppearance: "Primary", ItemIconStyle: "Regular", ItemTooltip: "Add new item"},{ItemKey: "edit", ItemDisplayName: "Edit", ItemIconName: "Edit", ItemAppearance: "Subtle", ItemIconStyle: "Regular"},{ItemKey: "delete", ItemDisplayName: "Delete", ItemIconName: "Delete", ItemDisabled: true, ItemAppearance: "Subtle", ItemIconStyle: "Filled"},{ItemKey: "info", ItemDisplayName: "Info", ItemIconName: "Info", ItemAppearance: "Subtle", ItemIconStyle: "Regular"})` |  |
| ItemTooltip | Text |  |  |
| ItemVisible | Text |  |  |
| Layout | Toolbar.Layout : IconAbove, IconAfter, IconBefore, IconOnly, TextOnly | `"Icon before"` |  |

## Événements

OnSelect

## Apparence

BasePaletteColor, ContentLanguage, Font, FontColor, FontItalic, FontSize, FontStrikethrough, FontUnderline, FontWeight, Padding

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Selected | Record | Éléments : les éléments à afficher dans la barre d’outils. |
| SelectedItems | Table | Éléments : les éléments à afficher dans la barre d’outils. |
