# Video

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| AutoStart | Boolean |  |  |
| ClosedCaptionsUrl | Hyperlink |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Image | Image |  | Fichier image ou URL à afficher. |
| ImagePosition | ImagePosition : Center, Fill, Fit, Stretch, Tile | `ImagePosition.Fill` | Modifier le mode d’affichage de l’image dans l’élément visuel. |
| Loop | Boolean |  | Redémarrer automatiquement la lecture une fois qu'elle est terminée. |
| Media | Media | `SampleVideo` |  |
| Reset | Boolean |  |  |
| ShowControls | Boolean | `true` | Afficher ou masquer les contrôles pour l’interaction avec l’élément visuel. |
| Start | Boolean |  | Démarrez ou arrêtez la lecture. |
| StartTime | Number |  |  |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnEnd, OnPause, OnStart

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, Fill, FocusedBorderColor, FocusedBorderThickness

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Duration | Number |  |
| Paused | Boolean |  |
| Time | Number |  |
