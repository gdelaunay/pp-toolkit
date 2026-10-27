# Control Copilot
Part of the control family MixedReality.

Control creation keywords:
```yaml
Control: Copilot
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: True; Canvas Component descendants supported: False
- Supported immediate children: unresolved internal template: CopilotTemplate_dataField
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - BotSchemaName: Text
      Default: ""
  - ContentLanguage: Text
      Default: ""
  - DataDescription: Text
      Default: ""
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Height: Number
      Default: 675
  - Items: Table
  - OnChange: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - UserName: Text
      Default: User().FullName
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 320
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
      Default: 675
  - LayoutMinWidth: Number
      Default: 320

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - BotSchemaName: Text - Permettre aux utilisateurs de modifier des bots dans Microsoft Copilot Studio
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DataDescription: Text - Décrivez les données connectées. Cela permet à Copilot de renvoyer des réponses plus contextuelles. Par exemple : prospects de vente pour la région Nord.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - ExternalWebsiteSource1: Text - Ajouter jusqu’à 4 sites web externes à la mise en service de Copilot pour la recherche
  - ExternalWebsiteSource2: Text - Ajouter jusqu’à 4 sites web externes à la mise en service de Copilot pour la recherche
  - ExternalWebsiteSource3: Text - Ajouter jusqu’à 4 sites web externes à la mise en service de Copilot pour la recherche
  - ExternalWebsiteSource4: Text - Ajouter jusqu’à 4 sites web externes à la mise en service de Copilot pour la recherche
  - Height: Number - Hauteur de l’objet visuel.
  - Selected: Record - Contexte du jeu de données à ajouter à la commande d’un utilisateur
  - SelectedItems: Table - Contexte du jeu de données à ajouter à la commande d’un utilisateur
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
