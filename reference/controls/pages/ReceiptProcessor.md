# ReceiptProcessor

Famille : Réalité mixte et IA.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| DefaultImage | Text |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| ImageDisplayed | Boolean | `true` |  |
| ShowBoundingBoxes | Boolean | `true` |  |
| ShowControls | Boolean | `true` |  |
| TabIndex | Number |  |  |
| Text | Text | `"Numériser le reçu"` |  |
| Tooltip | Text |  |  |

## Événements

OnChange

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, FillColor, FontColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| DetectedFields | Record | Propriété contenant les lignes de texte extraites après une numérisation d'image. |
| DetectedText | Record | Propriété contenant les lignes de texte extraites après une numérisation d'image. |
| MerchantAddress | Text | Adresse du prestataire extraite |
| MerchantName | Text | Nom du prestataire extrait |
| MerchantPhone | Text | Téléphone du prestataire extrait |
| OriginalImage | Text | Image d'origine du contrôle Processeur de reçus |
| PurchasedItems | Record | Éléments du reçu extraits |
| ShouldReset | Boolean |  |
| Subtotal | Text | Prix du sous-total extrait |
| Tax | Text | Taxe extraite |
| Tip | Text | Pourboire extrait |
| Total | Text | Prix du total extrait |
| TransactionDate | Text | Date de la transaction extraite |
| TransactionTime | Text | Heure de la transaction extraite |
