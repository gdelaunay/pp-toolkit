# CopilotAnswer

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Items | Table |  |  |
| LoadingMode | CopilotAnswer.LoadingMode : Eager, Lazy | `"lazy"` |  |
| Question | Text | `"Résumer les enregistrements"` |  |
| TabIndex | Number |  |  |
| Title | Text | `"Résumé"` |  |
| Tooltip | Text |  |  |

## Apparence

ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Answer | Text | Réponse donnée par Copilot |
| Selected | Record | Source de données |
| SelectedItems | Table | Source de données |
