# Control DataWedgeScanner
Part of the control family React.

Control creation keywords:
```yaml
Control: DataWedgeScanner
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - ContentLanguage: Text
      Default: ""
  - Decoders: Text
      Default: "EAN_8,EAN_13,UPC_A,UPC_E,CODE_128,CODE_39,CODE_93,CODABAR,QR_CODE,DATA_MATRIX,PDF_417,AZTEC,ITF,GS1_DATABAR"
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - EnableHardwareTrigger: Boolean
      Default: true
  - Height: Number
      Default: 40
  - OnError: Boolean
      Default: false
  - OnScan: Boolean
      Default: false
  - OnScanComplete: Boolean
      Default: false
  - ProfileName: Text
      Default: "PAM_DataWedgeScanner"
  - Scanning: Boolean
      Default: false
  - TimeoutMs: Number
      Default: 30000
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 40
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
      Default: 40
  - LayoutMinWidth: Number
      Default: 40

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - EventData: Text - Dernier événement d’analyse ou d’erreur au format VALEUR|TYPE (par exemple 12345|EAN_13), ERREUR|<code> ou FIN_SESSION|<count>. Vide jusqu’au déclenchement du premier événement.
  - EventSeq: Number - Compteur monotone incrémenté à chaque événement, afin que vous puissiez détecter un événement même si deux analyses consécutives renvoient la même chaîne VALEUR|TYPE.
  - Height: Number - Hauteur de l’objet visuel.
  - IsConfigured: Boolean - Vrai lorsque le profil DataWedge actuel et l’association à l’application ont été correctement configurés.
  - IsScanning: Boolean - Vrai lorsqu’une analyse ponctuelle déclenchée par logiciel est active.
  - LastBarcode: Text - Valeur du code-barres de la dernière analyse réussie. Vide en cas d’erreur.
  - LastError: Text - Code d’erreur le plus récent (par exemple TIMEOUT, USER_CANCELLED). Vide en cas de réussite.
  - LastEventAt: Text - Timestamp UTC au format ISO 8601 de l’événement le plus récent (analyse, erreur ou fin de session).
  - LastScannedAt: Text - Timestamp UTC au format ISO 8601 de la dernière analyse réussie.
  - LastSessionScanCount: Number - Production de compatibilité réservée pour les analyses de session (JSON).
  - LastSource: Text - Origine du déclencheur de la dernière analyse (matériel ou logiciel).
  - LastSymbology: Text - Symbologie de l’analyse la plus récente (par exemple EAN_13).
  - ScanCount: Number - Nombre d’analyses réussies depuis la création du contrôle.
  - SessionScansJson: Text - Production de compatibilité réservée. Les sessions de traitement par lots en continu ne sont pas visibles par les créateurs dans cette version.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
