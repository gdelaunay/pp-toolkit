# Classic/Slider

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Number | `50` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| HandleSize | Number | `42` | Taille de la poignée de curseur (ou curseur de défilement). |
| Layout | Layout : Horizontal, Vertical | `Layout.Horizontal` | Direction du curseur (horizontale ou verticale). |
| Max | Number | `100` | Valeur de curseur maximale. |
| Min | Number |  | Valeur de curseur minimale. |
| RailThickness | Number | `3` | Épaisseur du rail. |
| Reset | Boolean |  |  |
| ShowValue | Boolean | `true` | Afficher ou masquer l’info-bulle de la valeur lors de l’interaction avec l’élément visuel. |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnChange, OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, DisabledBorderColor, FocusedBorderColor, FocusedBorderThickness, HandleActiveFill, HandleFill, HandleHoverFill, HoverBorderColor, PressedBorderColor, RailFill, RailHoverFill, ValueFill, ValueHoverFill

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Value | Number |  |
