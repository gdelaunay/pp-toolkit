# ModernTextInput

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Text |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| MaxLength | Number |  | Indique le nombre maximal de caractères autorisés. |
| Placeholder | Text | `"Entrer du texte"` | Texte affiché lorsque la zone de saisie est vide, donnant un indice à l’utilisateur sur ce qu’il doit saisir. |
| Required | Boolean |  | Indique si la valeur de la propriété de sortie principale du contrôle est requise. |
| TriggerOutput | TriggerOutput : Delayed, FocusOut, Keypress | `TriggerOutput.Keypress` | Quand déclencher les mises à jour de la propriété de production principale (par exemple Text). Perte de focus : déclenche les mises à jour uniquement lorsque le contrôle d’entrée perd le focus. Différé : déclenche les mises à jour après un délai d’une demi-seconde. Utile pour retarder des opérations coûteuses jusqu’à ce que l’utilisateur ait terminé la saisie des données (par exemple pour filtrer lorsque l’entrée est utilisée dans d’autres formules). Appui sur une touche : déclenche les mises à jour immédiatement au fur et à mesure que l’utilisateur tape. |
| Type | TextInputType : Multiline, Password, Search, SingleLine | `TextInputType.SingleLine` | Modifiez la manière dont la zone de texte d’entrée formate le texte. |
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
| Text | Text | Le contenu textuel actuel du contrôle de saisie. Mises à jour au fur et à mesure que l’utilisateur tape. |
