# ModernNumberInput

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Number |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| HintText | Text |  | Texte de l’espace réservé affiché lorsque le contrôle est vide. |
| Max | Number |  | Valeur maximale |
| Min | Number |  | Valeur minimale |
| Precision | DecimalPrecision : 0, 1, 2, 3, 4, 5, Auto | `DecimalPrecision.Auto` | Nombre de décimales à afficher (Auto, 0-5). |
| Step | Number | `1` | Le montant à incrémenter ou décrémenter lors de l’utilisation des boutons de sélection. |
| ValidationState | ValidationState : Error, None | `ValidationState.None` | État de validation du contrôle d’entrée. Permet d’indiquer des erreurs ou des avertissements à l’utilisateur. |

## Événements

OnChange

## Apparence

Align, Appearance, BasePaletteColor, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, Fill, Font, FontWeight, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, RadiusBottomLeft, RadiusBottomRight, RadiusTopLeft, RadiusTopRight, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Value | Number | Valeur numérique actuelle du contrôle. Se met à jour lorsque l’utilisateur modifie la valeur |
