# Control SalesNavigatorLead
Part of the control family Classic.

Control creation keywords:
```yaml
Control: SalesNavigatorLead
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AuthenticationToken: Text
      Default: ""
  - BorderColor: Color
      Default: RGBA(0, 0, 0, 1)
  - BorderStyle: Enum
      Default: BorderStyle.Solid
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - CompanyName: Text
      Default: ""
  - ContentLanguage: Text
      Default: ""
  - CrmOrganizationId: Text
      Default: ""
  - CrmRecordId: Text
      Default: ""
  - Email: Text
      Default: ""
  - FirstName: Text
      Default: ""
  - Height: Number
      Default: 404
  - IsGetIntroducedTabVisible: Boolean
      Default: true
  - IsIcebreakersTabVisible: Boolean
      Default: true
  - IsRelatedLeadsTabVisible: Boolean
      Default: true
  - IsTopCardVisible: Boolean
      Default: true
  - LastName: Text
      Default: ""
  - Title: Text
      Default: ""
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 520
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
      Default: 404
  - LayoutMinWidth: Number
      Default: 520

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - BorderColor: Color - Couleur des bordures autour du contrôle
  - BorderStyle: Enum - Style des bordures autour du contrôle
  - BorderThickness: Number - Épaisseur ou largeur des bordures de l’élément visuel.
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - Height: Number - Hauteur de l’objet visuel.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
