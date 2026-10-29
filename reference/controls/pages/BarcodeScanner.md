# BarcodeScanner

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AssumeGS1 | Boolean |  |  |
| BarcodeType | BarcodeType : Auto, Aztec, Codabar, Code128, Code39, Code93, DataMatrix, Ean, … | `BarcodeType.Auto` | Choisissez le type de code-barres dont vous avez besoin. |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| FlashlightEnabled | Boolean |  |  |
| PreferFrontCamera | Boolean |  |  |
| Reset | Boolean |  |  |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Text | Text | `"Analyser"` | Texte à afficher. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnCancel, OnScan

## Apparence

Align, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, HoverBorderColor, HoverColor, HoverFill, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedColor, PressedFill, RadiusBottomLeft, RadiusBottomRight, RadiusTopLeft, RadiusTopRight, Size, Strikethrough, Underline, VerticalAlign

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Type | Text |  |
| Value | Text |  |
