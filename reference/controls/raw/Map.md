# Control Map
Part of the control family MixedReality.

Control creation keywords:
```yaml
Control: Map
```

Containment:
- Declared nesting: supports=False, replicates=False
- YAML children supported: True; Canvas Component descendants supported: False
- Supported immediate children: unresolved internal template: MapTemplate_dataField
Omitted restrictions do not imply unrestricted composition; flags, variants and compilation still apply. Mapped identities may be structural, not independently creatable controls.

Input Properties:
  - AddressDataSource: Enum
      Default: "Default"
      Enum name: Map.AddressDataSource
      Enum values: AzureMaps, BingMaps, Default
  - BorderColor: Color
      Default: RGBA(0, 18, 107, 1)
  - BorderRadius: Number
      Default: 0
  - BorderStyle: Enum
      Default: "solid"
      Enum name: BorderStyle
      Enum values: Dashed, Dotted, None, Solid
  - BorderThickness: Number
      Default: 0
  - Clustering: Boolean
      Default: true
  - Compass: Boolean
      Default: true
  - ContentLanguage: Text
      Default: ""
  - CurrentLocation: Boolean
      Default: false
  - CurrentLocationLatitude: Number
      Default: 0
  - CurrentLocationLongitude: Number
      Default: 0
  - DefaultLatitude: Number
      Default: 47.642967
  - DefaultLocation: Boolean
      Default: false
  - DefaultLongitude: Number
      Default: -122.126801
  - DefaultZoomLevel: Number
      Default: 16
  - DisplayMode: Enum
      Default: DisplayMode.Edit
      Enum name: DisplayMode
      Enum values: Disabled, Edit, View
  - Height: Number
      Default: 400
  - InfoCards: Enum
      Default: "None"
      Enum name: Map.InfoCards
      Enum values: None, OnClick, OnHover
  - Items: Table
  - ItemsAddresses: Text
  - ItemsColors: Text
  - ItemsIcons: Text
  - ItemsLabels: Text
  - ItemsLatitudes: Text
  - ItemsLongitudes: Text
  - MapStyle: Enum
      Default: "Road"
      Enum name: Map.MapStyle
      Enum values: GrayscaleDark, GrayscaleLight, HighContrastDark, HighContrastLight, Night, Road, RoadShadedRelief, Satellite, SatelliteRoadLabels
  - OnChange: Boolean
      Default: false
  - OnItemsChange: Boolean
      Default: false
  - OnLoad: Boolean
      Default: false
  - OnMapClick: Boolean
      Default: false
  - OnRouteDirectionChange: Boolean
      Default: false
  - OnSelect: Boolean
      Default: false
  - OnShapeCreated: Boolean
      Default: false
  - OnShapeDeleted: Boolean
      Default: false
  - OnShapeEdited: Boolean
      Default: false
  - OnShapeSelected: Boolean
      Default: false
  - PinColor: Color
      Default: RGBA(29, 114, 169, 1)
  - Pitch: Boolean
      Default: true
  - RouteMaintainOrder: Boolean
      Default: false
  - RouteOptimization: Enum
      Default: "None"
      Enum name: Map.RouteOptimization
      Enum values: Distance, None, Time
  - RouteTravelMode: Enum
      Default: "Car"
      Enum name: Map.RouteTravelMode
      Enum values: Car, Truck
  - RouteWaypointsAddresses: Text
  - RouteWaypointsLabels: Text
  - RouteWaypointsLatitudes: Text
  - RouteWaypointsLongitudes: Text
  - RouteWaypoints_Items: Table
  - SatelliteView: Boolean
      Default: false
  - ShapeColors: Text
  - ShapeDrawing: Boolean
      Default: false
  - ShapeEditingDeleting: Boolean
      Default: false
  - ShapeGeoJSONObjects: Text
  - ShapeLabels: Text
  - Shapes_Items: Table
  - ShowRoutePins: Boolean
      Default: true
  - ShowShapeLabels: Boolean
      Default: true
  - ShowShapes: Boolean
      Default: true
  - TabIndex: Number
      Default: 0
  - Tooltip: Text
      Default: ""
  - Transparency: Number
      Default: 0
  - UseRouting: Boolean
      Default: false
  - Visible: Boolean
      Default: true
  - Width: Number
      Default: 400
  - X: Number
      Default: 0
  - Y: Number
      Default: 0
  - Zoom: Boolean
      Default: true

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
      Default: 400
  - LayoutMinWidth: Number
      Default: 400

Additional input properties if a child of a Grid GroupContainer:
  - LayoutGridColumnEnd: Number
  - LayoutGridColumnStart: Number
  - LayoutGridRowEnd: Number
  - LayoutGridRowStart: Number

Output Properties:
  - Bounds: Record - Enregistrement qui définit les limites Nord, Sud, Est et Ouest actuelles de la carte.
  - CenterLocation: Record - Emplacement centre de la carte
  - ClickedLocation: Record - Emplacement activé de la carte
  - ContentLanguage: Text - Langue du contenu du contrôle, si différente du conteneur du contrôle.
  - DeletedShape: Record - GeoJSON de forme unique de la dernière forme supprimée, ou GeoJSON de collection de formes vide si aucune forme n’a été supprimée.
  - DisplayMode: Enum - État visuel et d'interaction du contrôle.
  - GeocodedItems: Record - Emplacements géocodés de la carte
  - GeoJSON: Text - Liste des fonctionnalités sur la carte (au format GeoJSON de la collection de fonctionnalités).
  - Height: Number - Hauteur de l’objet visuel.
  - ItemsAddresses: Text - Adresses des emplacements
  - ItemsColors: Text - Couleurs des emplacements
  - ItemsIcons: Text - Icônes des emplacements
  - ItemsLabels: Text - Étiquettes des emplacements
  - ItemsLatitudes: Text - Latitudes des emplacements
  - ItemsLongitudes: Text - Longitudes des emplacements
  - RouteDirection: Record - Collection optimale d’itinéraires entre les points de repère source et de destination lorsque l’itinéraire est activé.
  - RouteWaypointsAddresses: Text
  - RouteWaypointsLabels: Text
  - RouteWaypointsLatitudes: Text
  - RouteWaypointsLongitudes: Text
  - RouteWaypoints_Selected: Record - Points de repère de l’itinéraire affichés sur la carte
  - RouteWaypoints_SelectedItems: Table - Points de repère de l’itinéraire affichés sur la carte
  - Selected: Record - Emplacements affichés sur la carte
  - SelectedItems: Table - Emplacements affichés sur la carte
  - SelectedShape: Record - GeoJSON de forme unique de la forme sélectionnée, ou GeoJSON de collection de formes vide si aucune forme n’est sélectionnée.
  - Shapes_Selected: Record - Ensemble de données spécifiant les formes à placer sur la carte. Colonne ShapeGeoJSONObjects obligatoire et colonnes Étiquette de la forme et Couleur de la forme facultatives.
  - Shapes_SelectedItems: Table - Ensemble de données spécifiant les formes à placer sur la carte. Colonne ShapeGeoJSONObjects obligatoire et colonnes Étiquette de la forme et Couleur de la forme facultatives.
  - Visible: Boolean - Afficher ou masquer l’élément visuel.
  - Width: Number - Largeur de l’élément visuel.
  - X: Number - Position horizontale de l’élément visuel.
  - Y: Number - Position verticale de la valeur.
