# NativePenInput

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| ButtonText | Text | `"Capturer le dessin"` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| StrokeWidth | Number | `2` |  |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Apparence

BackgroundColor, ContentLanguage, StrokeColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| ErrorCode | Text | Code d’erreur stable pour l’échec le plus récent, ou vide en cas de réussite. |
| Result | Text | URI de données PNG pour le dessin capturé, ou vide lorsque la capture ne réussit pas. |
| Status | Text | Statut de la capture la plus récente (idle, ok, error ou cancelled). |
