# Barcode

Famille : Classiques.

Parents permis : Screen.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| BarcodeType | BarcodeType : Auto, Aztec, Codabar, Code128, Code39, Code93, DataMatrix, Ean, … | `BarcodeType.Upc` | Choisissez le type de code-barres dont vous avez besoin. |
| Camera | Number |  | Contrôlez quelle caméra de l’appareil est active. |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| ScanRate | Number | `20` | Contrôle le nombre de fois par seconde que le scanneur tente de lire un code-barres. |
| ShowLiveBarcodeDetection | Boolean | `true` | Afficher ou masquer un rectangle flottant autour d’un code-barres durant la détection et l’analyse. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Text | Text |  |
