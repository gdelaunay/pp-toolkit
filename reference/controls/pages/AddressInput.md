# AddressInput

Famille : Réalité mixte et IA.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AddressDataSource | AddressInput.AddressDataSource : AzureMaps, BingMaps, Default | `"Default"` |  |
| CountrySet | Text |  |  |
| Default | Text |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| HintText | Text | `"Entrée d’adresse"` |  |
| Language | AddressInput.Language : af-ZA, ar-SA, bg-BG, ca-ES, cs-CZ, da-DK, de-DE, el-GR, … | `"en-US"` |  |
| Latitude | Number |  |  |
| Longitude | Number |  |  |
| SearchResultLimit | Number | `4` |  |
| SearchWithinRadius | Boolean |  |  |
| TabIndex | Number |  |  |
| Tooltip | Text |  |  |

## Événements

OnAddressSelect, OnChange

## Apparence

BorderColor, BorderRadius, BorderStyle, BorderThickness, ContentLanguage, DisabledBorderColor, DisabledFillColor, DisabledFontColor, FillColor, Font, FontSize, FontWeight, HoverBorderColor, HoverFillColor, HoverFontColor, Italic, LineHeight, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedFillColor, PressedFontColor, Radius, Strikethrough, TextAlignment, TextColor, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Country | Text |  |
| CountryCode | Text | Code pays/région |
| CountryCodeISO3 | Text | Code pays ISO3 |
| CountrySecondarySubdivision | Text | Subdivision secondaire du pays/de la région |
| CountrySubdivision | Text | Subdivision du pays/de la région |
| CountrySubdivisionName | Text | Nom de la subdivision du pays/de la région |
| CountryTertiarySubdivision | Text | Subdivision tertiaire du pays/de la région |
| ExtendedPostalCode | Text | Code postal étendu |
| FreeformAddress | Text | Adresse de forme libre |
| LocalName | Text | Nom local |
| Municipality | Text |  |
| MunicipalitySubdivision | Text | Sous-division de commune |
| PostalCode | Text | Code postal |
| SearchResultJson | Text | Résultat de la recherche (basé sur la propriété Entrée utilisateur) affiché sous forme de chaîne dans la propriété de format JSON |
| SelectedLatitude | Number | Latitude de l’adresse sélectionnée par l’utilisateur dans le champ d’entrée |
| SelectedLongitude | Number | Longitude de l’adresse sélectionnée par l’utilisateur dans le champ d’entrée |
| StreetName | Text | Nom de la rue |
| StreetNumber | Text | Numéro de la rue |
| UserInput | Text | Texte tapé par l’utilisateur dans la zone d’entrée |
