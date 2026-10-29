# PowerBI

Famille : Classiques.

Parents permis : GroupContainer, Screen.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AllowNewAPI | Boolean |  |  |
| DashboardId | Text |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| LoadPowerBIContent | Boolean | `true` |  |
| PowerBIInteractions | Boolean | `true` | Lorsque la valeur est true, la vignette affiche les étiquettes Power BI natives au survol et cliquer sur la vignette permet d'ouvrir le tableau de bord Power BI associé. Lorsque la valeur est false, cliquer sur la vignette déclenche OnSelect. |
| Reset | Boolean |  |  |
| TileUrl | Text |  | Incorporation de l'URL de la vignette Power BI |
| WorkspaceId | Text |  |  |

## Événements

OnSelect

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.
