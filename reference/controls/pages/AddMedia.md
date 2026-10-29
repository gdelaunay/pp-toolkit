# AddMedia

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| ChangePictureText | Text | `"Modifier l’image"` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Reset | Boolean |  |  |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Text | Text | `"Appuyer ou cliquer pour ajouter une image"` | Texte à afficher. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |
| UseMobileCamera | Boolean |  |  |

## Événements

OnChange, OnSelect

## Apparence

Align, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, HoverBorderColor, HoverColor, HoverFill, Italic, Padding, PressedBorderColor, PressedColor, PressedFill, Size, Strikethrough, Underline, VerticalAlign

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Error | Text |  |
| FileName | Text |  |
| Media | Text |  |
