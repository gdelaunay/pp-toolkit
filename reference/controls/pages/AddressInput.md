# AddressInput

Famille : Réalité mixte et IA.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AddressDataSource | AddressInput.AddressDataSource : AzureMaps, BingMaps, Default | `"Default"` |
| CountrySet | Text |  |
| Default | Text |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| HintText | Text | `"Entrée d’adresse"` |
| Language | AddressInput.Language : af-ZA, ar-SA, bg-BG, ca-ES, cs-CZ, da-DK, de-DE, el-GR, … | `"en-US"` |
| Latitude | Number |  |
| Longitude | Number |  |
| SearchResultLimit | Number | `4` |
| SearchWithinRadius | Boolean |  |
| TabIndex | Number |  |
| Tooltip | Text |  |

## Événements

OnAddressSelect, OnChange

## Apparence

BorderColor, BorderRadius, BorderStyle, BorderThickness, ContentLanguage, DisabledBorderColor, DisabledFillColor, DisabledFontColor, FillColor, Font, FontSize, FontWeight, HoverBorderColor, HoverFillColor, HoverFontColor, Italic, LineHeight, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedFillColor, PressedFontColor, Radius, Strikethrough, TextAlignment, TextColor, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| Country | Text |
| CountryCode | Text |
| CountryCodeISO3 | Text |
| CountrySecondarySubdivision | Text |
| CountrySubdivision | Text |
| CountrySubdivisionName | Text |
| CountryTertiarySubdivision | Text |
| ExtendedPostalCode | Text |
| FreeformAddress | Text |
| LocalName | Text |
| Municipality | Text |
| MunicipalitySubdivision | Text |
| PostalCode | Text |
| SearchResultJson | Text |
| SelectedLatitude | Number |
| SelectedLongitude | Number |
| StreetName | Text |
| StreetNumber | Text |
| UserInput | Text |
