# BusinessCardReader

Famille : Réalité mixte et IA.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| DefaultImage | Text |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| ImageDisplayed | Boolean | `true` |  |
| ShowControls | Boolean | `true` |  |
| TabIndex | Number |  |  |
| Text | Text | `"Numériser la carte de visite"` |  |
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
| AddressCity | Text | Ville de l’adresse extraite |
| AddressCountryRegion | Text | Pays/région de l’adresse extraite |
| AddressPostalCode | Text | Code postal de l’adresse extraite |
| AddressPostOfficeBox | Text | Boîte postale de l'adresse extraite |
| AddressState | Text | Département de l'adresse extrait |
| AddressStreet | Text | Rue de l’adresse extraite |
| BusinessPhone | Text | Numéro de téléphone professionnel extrait |
| CleanedImage | Text | Image nettoyée extraite |
| CompanyName | Text | Nom de société extrait |
| Department | Text | Service extrait |
| Email | Text | Courrier électronique extrait |
| Fax | Text | Numéro de télécopie extrait |
| FirstName | Text | Prénom extrait |
| FullAddress | Text | Adresse complète extraite |
| FullName | Text | Nom complet extrait |
| JobTitle | Text | Fonction extraite |
| LastName | Text | Nom extrait |
| MobilePhone | Text | Numéro de téléphone mobile extrait |
| OriginalImage | Text | Image d’origine du contrôle du lecteur de carte de visite |
| ShouldReset | Boolean |  |
| Website | Text | Site Web extrait |
