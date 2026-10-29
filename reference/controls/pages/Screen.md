# Screen


## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| BackgroundImage | Image |  | Image de fond de l'écran. |
| ImagePosition | ImagePosition : Center, Fill, Fit, Stretch, Tile |  | Position de l'image de fond. |
| LoadingSpinner | LoadingSpinner : Controls, Data, None |  | Indicateur de chargement jusqu'à l'affichage des contrôles de premier niveau. |

## Événements

OnHidden, OnVisible

## Apparence

ContentLanguage, Fill, LoadingSpinnerColor

## Position et taille

Height, Width

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Name | Text | Nom de l'écran. |
| Orientation | Enum | Horizontal si Width > Height. |
| Size | Number | Taille d'écran 1 à 4 (ScreenSize : Small, Medium, Large, ExtraLarge), d'après App.SizeBreakpoints. |
