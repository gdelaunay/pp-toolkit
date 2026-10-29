# NativePdfViewer

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| ButtonLabel | Text | `"Ouvrir le PDF"` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| DocumentTitle | Text |  |  |
| EnableCache | Boolean | `true` |  |
| MaxFileSize | Number | `50` |  |
| PdfUrl | Text |  |  |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Apparence

ButtonColor, ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| ErrorCode | Text | Code d’erreur pour l’échec le plus récent, ou vide en cas de réussite. |
| LastAction | Text | Ce que l’utilisateur a fait avant de fermer la visionneuse : ignoré, partagé ou imprimé. |
| PageCount | Number | Nombre total de pages dans le document ouvert. |
| Status | Text | « inactif », « ok » ou « erreur » pour la tentative la plus récente. |
