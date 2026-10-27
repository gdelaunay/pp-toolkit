# Control BusinessCardReader
Part of the control family MixedReality.

Control creation keywords:
```yaml
Control: BusinessCardReader
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - BorderColor: Color
      Default: RGBA(210, 208, 206, 1)
  - BorderStyle: Enum
      Default: "solid"
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 1
  - ContentLanguage: Text
      Default: ""
  - DefaultImage: Text
      Default: ""
  - DisabledBorderColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledColor: Color
      Default: RGBA(166, 166, 166, 1)
  - DisabledFill: Color
      Default: RGBA(244, 244, 244, 1)
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - FillColor: Color
      Default: RGBA(61, 95, 174, 1)
  - FontColor: Color
      Default: RGBA(255, 255, 255, 1)
  - Height: Number
      Default: 250
  - ImageDisplayed: Boolean
      Default: true
  - OnChange: Boolean
      Default: false
  - ShowControls: Boolean
      Default: true
  - TabIndex: Number
      Default: 0
  - Text: Text
      Default: "Numériser la carte de visite"
  - Tooltip: Text
      Default: ""
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 350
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
      Default: 250
  - LayoutMinWidth: Number
      Default: 350

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AddressCity: Text - Ville de l’adresse extraite
  - AddressCountryRegion: Text - Pays/région de l’adresse extraite
  - AddressPostalCode: Text - Code postal de l’adresse extraite
  - AddressPostOfficeBox: Text - Boîte postale de l'adresse extraite
  - AddressState: Text - Département de l'adresse extrait
  - AddressStreet: Text - Rue de l’adresse extraite
  - BusinessPhone: Text - Numéro de téléphone professionnel extrait
  - CleanedImage: Text - Image nettoyée extraite
  - CompanyName: Text - Nom de société extrait
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - Department: Text - Service extrait
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - Email: Text - Courrier électronique extrait
  - Fax: Text - Numéro de télécopie extrait
  - FirstName: Text - Prénom extrait
  - FullAddress: Text - Adresse complète extraite
  - FullName: Text - Nom complet extrait
  - Height: Number
  - JobTitle: Text - Fonction extraite
  - LastName: Text - Nom extrait
  - MobilePhone: Text - Numéro de téléphone mobile extrait
  - OriginalImage: Text - Image d’origine du contrôle du lecteur de carte de visite
  - ShouldReset: Boolean
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Website: Text - Site Web extrait
  - Width: Number
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
