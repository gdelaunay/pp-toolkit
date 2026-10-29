# GroupContainer

Famille : Classiques.

`Variant` (obligatoire) : `AutoLayout`, `GridLayout`, `ManualLayout`.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| DropShadow | DropShadow : Bold, ExtraBold, Light, None, Regular, Semibold, Semilight | `DropShadow.Light` | Ajoute un effet d’ombre autour du contrôle |
| EnableChildFocus | Boolean | `true` | Active les taquets de tabulation dans le contrôle. Lorsqu’ils sont désactivés, les contrôles enfants se comportent comme si leur valeur TabIndex était égale à -1. |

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

| Propriété | Type | Description |
|---|---|---|
| ChildTabPriority | Boolean | Lorsque cette option est activée, les taquets de tabulation passent par chaque contrôle enfant avant de passer aux contrôles frères. Lorsqu’elle est désactivée, seule la position relative des contrôles est utilisée pour déterminer les taquets de tabulation et l’ordre peut entrer et sortir du contrôle plusieurs fois. La définition de la propriété TabIndex sur une valeur supérieure à 0 a priorité sur les deux comportements. |
| LayoutGridColumnMinWidth | Number | Largeur minimale de ce contrôle dans la grille de disposition |
| LayoutGridColumns | Number | Colonnes |
| LayoutGridRowMinHeight | Number | Hauteur minimale de ce contrôle dans la grille de disposition |
| LayoutGridRows | Number | CommonProperties_LayoutGridRows_Tooltip |
| PaddingBottom | Number | Espace entre le bas de l’élément visuel et le contenu intérieur. |
| PaddingLeft | Number | Espace entre le côté gauche de l’élément visuel et le contenu intérieur. |
| PaddingRight | Number | Espace entre le côté droit de l’élément visuel et le contenu intérieur. |
| PaddingTop | Number | Espace entre le haut de l’élément visuel et le contenu intérieur. |
