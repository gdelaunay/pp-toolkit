# ModernProgressBar

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text | `"Barre de progression"` | Étiquette lue par les lecteurs d’écran. |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Indeterminate | Boolean |  |  |
| Max | Number | `100` |  |
| Shape | ProgressShape : Rounded, Square | `ProgressShape.Rounded` |  |
| Thickness | ProgressThickness : Large, Medium | `ProgressThickness.Medium` |  |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |
| Value | Number | `50` | Valeur de progression actuelle (numérique). |

## Apparence

BasePaletteColor, ContentLanguage, FillColor, ProgressColor, TrackColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.
