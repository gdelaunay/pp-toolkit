# BarcodeReader

Famille : Réalité mixte et IA.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| BarcodeType | BarcodeReader.BarcodeType : Auto, Aztec, Codabar, Code128, Code39, Code93, DataMatrix, Ean, … | `"Auto"` |  |
| BeepOnScan | Boolean | `true` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| PreferFrontCamera | Boolean |  |  |
| ScanningMode | BarcodeReader.ScanningMode : AutomaticallyScan, ScanInline, ScanMultiple, SelectToScan | `"Select to scan"` |  |
| ScanningQuality | BarcodeReader.ScanningQuality : Automatic, High, Low, Medium, VeryHigh | `"Automatic"` |  |
| TabIndex | Number |  |  |
| Text | Text | `"Lecteur de code-barres"` |  |
| Tooltip | Text |  |  |
| VibrateOnScan | Boolean | `true` |  |

## Événements

OnCancel, OnChange, OnScan

## Apparence

BorderFillColor, BorderRadius, BorderStyle, BorderThickness, ContentLanguage, Disabled, DisabledBorderColor, DisabledContentColor, DisabledFillColor, FillColor, Font, FontSize, FontWeight, HoverBorderColor, HoverContentColor, HoverFillColor, Italic, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedContentColor, PressedFillColor, Strikethrough, TextAlignment, TextColor, Underline, VerticalAlign

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Barcodes | Record | Liste des résultats de code-barres renvoyés par le lecteur de code-barres |
