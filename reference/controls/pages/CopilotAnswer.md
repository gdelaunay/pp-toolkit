# CopilotAnswer

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| Items | Table |  |
| LoadingMode | CopilotAnswer.LoadingMode : Eager, Lazy | `"lazy"` |
| Question | Text | `"Résumer les enregistrements"` |
| TabIndex | Number |  |
| Title | Text | `"Résumé"` |
| Tooltip | Text |  |

## Apparence

ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| Answer | Text |
| Selected | Record |
| SelectedItems | Table |
