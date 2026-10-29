# Timer

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AutoPause | Boolean | `true` | Suspendre automatiquement le minuteur lorsque vous quittez l’écran. |
| AutoStart | Boolean |  | Démarrer automatiquement le minuteur lorsque l’écran s’affiche. |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Duration | Number | `60000` | Durée du minuteur en millisecondes. |
| Repeat | Boolean |  | Répéter ou exécuter en boucle le minuteur automatiquement. |
| Reset | Boolean |  | Arrêter le minuteur et réinitialiser la valeur à 0. |
| Start | Boolean |  | Démarrez ou arrêtez le minuteur. |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Text | Text | `Text(Time(0, 0, Self.Value/1000), "hh:mm:ss")` | Texte à afficher. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnSelect, OnTimerEnd, OnTimerStart

## Apparence

Align, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, HoverBorderColor, HoverColor, HoverFill, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedColor, PressedFill, RadiusBottomLeft, RadiusBottomRight, RadiusTopLeft, RadiusTopRight, Size, Strikethrough, Underline, VerticalAlign

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Value | Number |  |
