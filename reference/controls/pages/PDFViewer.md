# PDFViewer

Famille : Classiques.

Parents permis : Screen.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Document | Blob | `SamplePdf` |  |
| FindNext | Boolean |  |  |
| FindPrevious | Boolean |  |  |
| FindText | Text |  |  |
| Page | Number | `1` | Page du document à afficher |
| Password | Text |  |  |
| ShowControls | Boolean |  | Afficher ou masquer les contrôles pour l’interaction avec l’élément visuel. |
| ShowPasswordPrompt | Boolean | `true` |  |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |
| Zoom | Number | `Zoom.FitWidth` |  |

## Événements

OnStateChange

## Apparence

BorderColor, BorderStyle, BorderThickness, ContentLanguage, DisabledBorderColor, Fill, HoverBorderColor, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| ActualZoom | Number | Niveau de zoom du document affiché (100 = taille réelle) |
| CurrentFindText | Text | Terme recherché actuellement en surbrillance dans le document PDF |
| CurrentPage | Number | Numéro de la page affichée. |
| PageCount | Number | Nombre de pages dans le document chargé |
| PasswordState | Enum | État de mot de passe du document PDF. |
