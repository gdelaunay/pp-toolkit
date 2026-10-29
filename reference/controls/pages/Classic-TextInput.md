# Classic/TextInput

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Clear | Boolean |  | Affichez ou masquez le bouton Effacer de la zone de texte d’entrée. |
| Default | Text | `"Entrée de texte"` |  |
| DelayOutput | Boolean |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| EnableSpellCheck | Boolean |  | Activez/désactivez la vérification orthographique. |
| Format | TextFormat : Number, Text | `TextFormat.Text` | Modifiez la manière dont la zone de texte d’entrée formate le texte. |
| HintText | Text |  | Échantillon ou texte instructionnel masqué lors de la sélection de la zone de texte. |
| MaxLength | Number |  |  |
| Mode | TextMode : MultiLine, Password, SingleLine | `TextMode.SingleLine` | Modifiez la manière dont la zone de texte d’entrée affiche le texte. |
| Reset | Boolean |  |  |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |
| VirtualKeyboardMode | VirtualKeyboardMode : Auto, Numeric, Text | `VirtualKeyboardMode.Auto` | Type de clavier virtuel affiché sur les appareils à écran tactile |

## Événements

OnChange, OnSelect

## Apparence

Align, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, HoverBorderColor, HoverColor, HoverFill, Italic, LineHeight, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedColor, PressedFill, RadiusBottomLeft, RadiusBottomRight, RadiusTopLeft, RadiusTopRight, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Text | Text |  |
