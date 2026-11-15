# GroupContainer

Famille : Classiques.

`Variant` (obligatoire) : `AutoLayout`, `GridLayout`, `ManualLayout`.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| DropShadow | DropShadow : Bold, ExtraBold, Light, None, Regular, Semibold, Semilight | `DropShadow.Light` |
| EnableChildFocus | Boolean | `true` |

## Propriétés selon la variante

| Propriété | Type | Variantes |
|---|---|---|
| LayoutAlignItems | LayoutAlignItems : Center, End, Start, Stretch | AutoLayout |
| LayoutDirection | LayoutDirection : Horizontal, Vertical | AutoLayout |
| LayoutGap | Number | AutoLayout, GridLayout |
| LayoutJustifyContent | LayoutJustifyContent : Center, End, SpaceBetween, Start | AutoLayout |
| LayoutOverflowX | LayoutOverflow : Hide, Scroll | AutoLayout, GridLayout |
| LayoutOverflowY | LayoutOverflow : Hide, Scroll | AutoLayout, GridLayout |
| LayoutWrap | Boolean | AutoLayout |
| PaddingBottom | Number | toutes |
| PaddingLeft | Number | toutes |
| PaddingRight | Number | toutes |
| PaddingTop | Number | toutes |
| ChildTabPriority | Boolean | GridLayout, ManualLayout |
| LayoutGridColumnMinWidth | Number | GridLayout |
| LayoutGridColumns | Number | GridLayout |
| LayoutGridRowMinHeight | Number | GridLayout |
| LayoutGridRows | Number | GridLayout |

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, Fill, RadiusBottomLeft, RadiusBottomRight, RadiusTopLeft, RadiusTopRight

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| ChildTabPriority | Boolean |
| LayoutGridColumnMinWidth | Number |
| LayoutGridColumns | Number |
| LayoutGridRowMinHeight | Number |
| LayoutGridRows | Number |
| PaddingBottom | Number |
| PaddingLeft | Number |
| PaddingRight | Number |
| PaddingTop | Number |
