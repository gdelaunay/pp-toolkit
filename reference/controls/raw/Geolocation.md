# Control Geolocation
Part of the control family React.

Control creation keywords:
```yaml
Control: Geolocation
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: False; Canvas Component descendants supported: False
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AccessibleLabel: Text
      Default: ""
  - backgroundColor: Text
      Default: "#FFFFFF"
  - ContentLanguage: Text
      Default: ""
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - distanceFilterMeters: Number
      Default: 10
  - Height: Number
      Default: 64
  - intervalMs: Number
      Default: 30000
  - persistAcrossRestarts: Boolean
      Default: false
  - startTracking: Boolean
      Default: false
  - stopTracking: Boolean
      Default: false
  - Tooltip: Text
      Default: ""
  - trackInBackground: Boolean
      Default: false
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 200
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
      Default: 64
  - LayoutMinWidth: Number
      Default: 200

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - AccessibleLabel: Text - Étiquette lue par les lecteurs d’écran.
  - accuracy: Number - Précision horizontale de la dernière lecture, en mètres
  - altitude: Number - Altitude de la dernière lecture, en mètres (lorsqu’elle est disponible)
  - backgroundPermission: Boolean - État de l’autorisation d’accès à la localisation en arrière-plan
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - errorCode: Text - Code renseigné lorsque trackingStatus est en erreur
  - errorMessage: Text - Message lisible par l’utilisateur lorsque trackingStatus est en erreur
  - foregroundPermission: Boolean - État de l’autorisation d’accès à la localisation au premier plan
  - heading: Number - Direction du déplacement en degrés (lorsqu’elle est disponible)
  - Height: Number - Hauteur de l’objet visuel.
  - isTracking: Boolean - Vrai lorsque le suivi en arrière-plan est actuellement actif
  - latitude: Number - Latitude de la dernière lecture, en degrés (mise à jour toutes les 10 secondes pendant le suivi)
  - longitude: Number - Longitude de la dernière lecture, en degrés (mise à jour toutes les 10 secondes pendant le suivi)
  - notificationPermission: Boolean - État accordé de l’autorisation de notification (POST_NOTIFICATIONS sur Android 13 ou version ultérieure, autorisation de notification sur iOS)
  - speed: Number - Vitesse de déplacement en mètres par seconde (lorsqu’elle est disponible)
  - timestampMs: Text - Millisecondes de l’époque Unix (UTC) correspondant à la capture de la dernière lecture, représentées sous forme de texte pour préserver toute la plage de valeurs.
  - Tooltip: Text - Texte à afficher au pointage sur un objet visuel.
  - trackingStatus: Text - L’une des valeurs suivantes : tracking, stopped, starting, stopping, error, unknown. La valeur unknown indique que le contrôle charge encore l’état natif.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
