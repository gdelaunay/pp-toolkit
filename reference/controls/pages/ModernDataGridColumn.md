# ModernDataGridColumn

Famille : Modernes.

`Variant` (obligatoire) : `Boolean`, `Button`, `ComplexOptionSet`, `ComplexType`, `Currency`, `DateTime`, `Email`, `Image`, `Number`, `Phone`, `Textual`, `Url`.

Parents permis : ModernDataGrid.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| FieldDisplayName | Text |  |  |
| FieldName | Text |  |  |
| FieldVariantName | Text |  |  |

## Propriétés selon la variante

| Propriété | Type | Variantes |
|---|---|---|
| DisplayType | BooleanDisplay : Checkbox, Text, Toggle | Boolean |
| Icon | Text | Boolean, Button, ComplexOptionSet, ComplexType, Currency, DateTime, Email, Number, Phone, Textual, Url |
| Text | Text | Boolean, Button, ComplexOptionSet, ComplexType, Currency, DateTime, Email, Phone, Textual, Url |
| Value | Boolean | Boolean, Number |
| AccessibleLabel | Text | Button, Image |
| Appearance | ButtonAppearance : Outline, Primary, Secondary, Subtle, Transparent | Button |
| OnSelect | Boolean | Button |
| Wrap | Boolean | Button, Textual |
| Image | Image | Image |
| URL | Text | Url |

## Apparence

ContentLanguage

## Position et taille

Visible, Width

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.
