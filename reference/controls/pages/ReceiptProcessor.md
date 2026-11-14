# ReceiptProcessor

Famille : Réalité mixte et IA.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| DefaultImage | Text |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| ImageDisplayed | Boolean | `true` |
| ShowBoundingBoxes | Boolean | `true` |
| ShowControls | Boolean | `true` |
| TabIndex | Number |  |
| Text | Text | `"Numériser le reçu"` |
| Tooltip | Text |  |

## Événements

OnChange

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, FillColor, FontColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| DetectedFields | Record |
| DetectedText | Record |
| MerchantAddress | Text |
| MerchantName | Text |
| MerchantPhone | Text |
| OriginalImage | Text |
| PurchasedItems | Record |
| ShouldReset | Boolean |
| Subtotal | Text |
| Tax | Text |
| Tip | Text |
| Total | Text |
| TransactionDate | Text |
| TransactionTime | Text |
