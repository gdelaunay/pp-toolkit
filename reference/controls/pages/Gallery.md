# Gallery

Famille : Classiques.

`Variant` (obligatoire) : `Horizontal`, `VariableHeight`, `Vertical`, `BrowseLayout_Vertical_OneTextVariant_ver5.0`, `BrowseLayout_Vertical_TwoTextVariant_ver5.0`, `BrowseLayout_Vertical_ThreeTextVariant_ver5.0`, `BrowseLayout_Vertical_OneTextOneImageVariant_ver5.0`, `BrowseLayout_Vertical_TwoTextOneImageVariant_ver5.0`, `BrowseLayout_Vertical_ThreeTextOneImageVariant_ver5.0`, `BrowseLayout_Vertical_OneImageTwoColumnVariant_ver5.0`, `BrowseLayout_Vertical_OneImageThreeColumnVariant_ver5.0`, `BrowseLayout_Vertical_TwoTextOneImageTwoColumnVariant_ver5.0`, `BrowseLayout_Vertical_TwoTextOneImageTwoColumnOverlayVariant_ver5.0`, `BrowseLayout_Horizontal_TwoTextOneImageVariant_ver5.0`, `BrowseLayout_Horizontal_TwoTextOneImageOverlayVariant_ver5.0`, `BrowseLayout_Flexible_SocialFeed_ver5.0`, `BrowseLayout_Flexible_NewsFeed_ver5.0`.

Contient des contrôles enfants (répétés pour chaque élément).

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| Default | Record |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| NavigationStep | Number | `1` |  |
| Selectable | Boolean | `true` |  |
| ShowNavigation | Boolean |  |  |
| TabIndex | Number | `-1` | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Transition | Transition : None, Pop, Push | `Transition.None` |  |

## Propriétés selon la variante

| Propriété | Type | Variantes |
|---|---|---|
| AccessibleLabel | Text | toutes |
| BorderColor | Color | toutes |
| BorderThickness | Number | toutes |
| DelayItemLoading | Boolean | toutes |
| Height | Number | toutes |
| Items | Table | toutes |
| LoadingSpinner | LoadingSpinner : Controls, Data, None | toutes |
| ShowScrollbar | Boolean | toutes |
| TemplatePadding | Number | toutes |
| TemplateSize | Number | toutes |
| Width | Number | toutes |
| WrapCount | Number | Horizontal, Vertical, BrowseLayout_Vertical_OneTextVariant_ver5.0, BrowseLayout_Vertical_TwoTextVariant_ver5.0, BrowseLayout_Vertical_ThreeTextVariant_ver5.0, BrowseLayout_Vertical_OneTextOneImageVariant_ver5.0, BrowseLayout_Vertical_TwoTextOneImageVariant_ver5.0, BrowseLayout_Vertical_ThreeTextOneImageVariant_ver5.0, BrowseLayout_Vertical_OneImageTwoColumnVariant_ver5.0, BrowseLayout_Vertical_OneImageThreeColumnVariant_ver5.0, BrowseLayout_Vertical_TwoTextOneImageTwoColumnVariant_ver5.0, BrowseLayout_Vertical_TwoTextOneImageTwoColumnOverlayVariant_ver5.0, BrowseLayout_Horizontal_TwoTextOneImageVariant_ver5.0, BrowseLayout_Horizontal_TwoTextOneImageOverlayVariant_ver5.0 |
| X | Number | toutes |
| Y | Number | toutes |
| MaxTemplateSize | Number | VariableHeight, BrowseLayout_Flexible_SocialFeed_ver5.0, BrowseLayout_Flexible_NewsFeed_ver5.0 |

## Apparence

BorderStyle, ContentLanguage, Fill, FocusedBorderColor, FocusedBorderThickness, LoadingSpinnerColor

## Position et taille

Visible

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| AccessibleLabel | Text | Étiquette lue par les lecteurs d’écran. |
| AllItems | Table |  |
| AllItemsCount | Number |  |
| BorderColor | Color | Couleur des bordures autour du contrôle |
| BorderThickness | Number | Épaisseur ou largeur des bordures de l’élément visuel. |
| Height | Number | Hauteur de l’objet visuel. |
| Selected | Record |  |
| TemplateHeight | Number |  |
| TemplatePadding | Number | Espace entre les modèles répétitifs. |
| TemplateWidth | Number |  |
| Valid | Boolean | Indique la validité des données. |
| VisibleIndex | Number |  |
| Width | Number | Largeur de l’élément visuel. |
| X | Number | Position horizontale de l’élément visuel. |
| Y | Number | Position verticale de la valeur. |
