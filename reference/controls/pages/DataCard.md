# DataCard

Famille : Classiques.

`Variant` (facultatif) : `BlankCard`.

Contient des contrôles enfants.

Parents permis : FluidGrid, Form, FormViewer.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Update | Record |  | Mise à jour à appliquer à une Source de données pour une valeur de contrôle modifiée, exprimée sous la forme d’un Enregistrement. Agrégée par la propriété Mises à jour de Galeries, et utilisée avec la fonction Correctif. Si l’utilisateur n’a pas modifié la valeur de ce contrôle, cette propriété est vide. |
| WidthFit | Boolean |  | Largeur que cette carte atteint pour s'ajuster au formulaire. |

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, Fill

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.
