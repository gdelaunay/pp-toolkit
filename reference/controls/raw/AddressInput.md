# Control AddressInput
Part of the control family MixedReality.

Control creation keywords:
```yaml
Control: AddressInput
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AddressDataSource: Enum
      Default: "Default"
      Enum name: AddressInput.AddressDataSource
      Enum values: AzureMaps, BingMaps, Default
  - BorderColor: Color
      Default: RGBA(0, 18, 107, 1)
  - BorderRadius: Number
      Default: 5
  - BorderStyle: Enum
      Default: "solid"
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 2
  - ContentLanguage: Text
      Default: ""
  - CountrySet: Text
      Default: ""
  - Default: Text
      Default: ""
  - DisabledBorderColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledFillColor: Color
      Default: RGBA(244, 244, 244, 1)
  - DisabledFontColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - FillColor: Color
      Default: RGBA(255, 255, 255, 1)
  - Font: Enum
      Default: "'Open Sans', sans-serif"
      Enum name: Font
      Enum values: Arial, Courier New, Dancing Script, Georgia, Great Vibes, Lato, Lato Black, Lato Hairline, Lato Light, Open Sans, Open Sans Condensed, Patrick Hand, Segoe UI, Verdana
  - FontSize: Number
      Default: 21
  - FontWeight: Enum
      Default: "normal"
      Enum name: FontWeight
      Enum values: Bold, Lighter, Normal, Semibold
  - Height: Number
      Default: 70
  - HintText: Text
      Default: "Entrée d’adresse"
  - HoverBorderColor: Color
      Default: RGBA(0, 18, 107, 1)
  - HoverFillColor: Color
      Default: RGBA(186, 202, 226, 1)
  - HoverFontColor: Color
      Default: RGBA(0, 0, 0, 1)
  - Italic: Boolean
      Default: false
  - Language: Enum
      Default: "en-US"
      Enum name: AddressInput.Language
      Enum values: af-ZA, ar-SA, bg-BG, ca-ES, cs-CZ, da-DK, de-DE, el-GR, en-AU, en-GB, en-NZ, en-US, es-419, es-ES, et-EE, eu-ES, fi-FI, fr-CA, fr-FR, gl-ES, he-IL, hr-HR, hu-HU, id-ID, it-IT, kk-KZ, lt-LT, lv-LV, ms-MY, nb-NO, nl-BE, nl-NL, pl-PL, pt-BR, pt-PT, ro-RO, ru-RU, sk-SK, sl-SL, sr-RS, sv-SE, th-TH, tr-TR, uk-UA, vi-VN, zh-CN, zh-TW
  - Latitude: Number
      Default: 0
  - LineHeight: Number
      Default: 1.2
  - Longitude: Number
      Default: 0
  - OnAddressSelect: Boolean
      Default: false
  - OnChange: Boolean
      Default: false
  - PaddingBottom: Number
      Default: 5
  - PaddingLeft: Number
      Default: 12
  - PaddingRight: Number
      Default: 5
  - PaddingTop: Number
      Default: 5
  - PressedBorderColor: Color
      Default: RGBA(0, 18, 107, 1)
  - PressedFillColor: Color
      Default: RGBA(255, 255, 255, 1)
  - PressedFontColor: Color
      Default: RGBA(0, 0, 0, 1)
  - Radius: Text
      Default: ""
  - SearchResultLimit: Number
      Default: 4
  - SearchWithinRadius: Boolean
      Default: false
  - Strikethrough: Boolean
      Default: false
  - TabIndex: Number
      Default: 0
  - TextAlignment: Enum
      Default: "left"
      Enum name: Align
      Enum values: Center, Justify, Left, Right
  - TextColor: Color
      Default: RGBA(0, 0, 0, 1)
  - Tooltip: Text
      Default: ""
  - Underline: Boolean
      Default: false
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 560
  - X: Number
      Default: 0
  - Y: Number
      Default: 0

Additional input properties if a child of a Vertical or Horizontal GroupContainer:
  - AlignInContainer: Enum
      Default: AlignInContainer.SetByContainer
      Enum name: AlignInContainer
      Enum values: Center, End, SetByContainer, Start, Stretch
  - FillPortions: Number
      Default: 0
  - LayoutMaxHeight: Number
      Default: 0
  - LayoutMaxWidth: Number
      Default: 0
  - LayoutMinHeight: Number
      Default: 70
  - LayoutMinWidth: Number
      Default: 560

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - Country: Text
  - CountryCode: Text - Code pays/région
  - CountryCodeISO3: Text - Code pays ISO3
  - CountrySecondarySubdivision: Text - Subdivision secondaire du pays/de la région
  - CountrySubdivision: Text - Subdivision du pays/de la région
  - CountrySubdivisionName: Text - Nom de la subdivision du pays/de la région
  - CountryTertiarySubdivision: Text - Subdivision tertiaire du pays/de la région
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - ExtendedPostalCode: Text - Code postal étendu
  - FreeformAddress: Text - Adresse de forme libre
  - Height: Number - Hauteur de l’objet visuel.
  - LocalName: Text - Nom local
  - Municipality: Text
  - MunicipalitySubdivision: Text - Sous-division de commune
  - PostalCode: Text - Code postal
  - SearchResultJson: Text - Résultat de la recherche (basé sur la propriété Entrée utilisateur) affiché sous forme de chaîne dans la propriété de format JSON
  - SelectedLatitude: Number - Latitude de l’adresse sélectionnée par l’utilisateur dans le champ d’entrée
  - SelectedLongitude: Number - Longitude de l’adresse sélectionnée par l’utilisateur dans le champ d’entrée
  - StreetName: Text - Nom de la rue
  - StreetNumber: Text - Numéro de la rue
  - UserInput: Text - Texte tapé par l’utilisateur dans la zone d’entrée
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
