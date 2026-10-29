# Map

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AddressDataSource | Map.AddressDataSource : AzureMaps, BingMaps, Default | `"Default"` |  |
| Clustering | Boolean | `true` |  |
| Compass | Boolean | `true` |  |
| CurrentLocation | Boolean |  |  |
| CurrentLocationLatitude | Number |  |  |
| CurrentLocationLongitude | Number |  |  |
| DefaultLatitude | Number | `47.642967` |  |
| DefaultLocation | Boolean |  |  |
| DefaultLongitude | Number | `-122.126801` |  |
| DefaultZoomLevel | Number | `16` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| InfoCards | Map.InfoCards : None, OnClick, OnHover | `"None"` |  |
| Items | Table |  |  |
| ItemsAddresses | Text |  | Adresses des emplacements |
| ItemsColors | Text |  | Couleurs des emplacements |
| ItemsIcons | Text |  | Icônes des emplacements |
| ItemsLabels | Text |  | Étiquettes des emplacements |
| ItemsLatitudes | Text |  | Latitudes des emplacements |
| ItemsLongitudes | Text |  | Longitudes des emplacements |
| MapStyle | Map.MapStyle : GrayscaleDark, GrayscaleLight, HighContrastDark, HighContrastLight, Night, Road, RoadShadedRelief, Satellite, … | `"Road"` |  |
| Pitch | Boolean | `true` |  |
| RouteMaintainOrder | Boolean |  |  |
| RouteOptimization | Map.RouteOptimization : Distance, None, Time | `"None"` |  |
| RouteTravelMode | Map.RouteTravelMode : Car, Truck | `"Car"` |  |
| RouteWaypointsAddresses | Text |  |  |
| RouteWaypointsLabels | Text |  |  |
| RouteWaypointsLatitudes | Text |  |  |
| RouteWaypointsLongitudes | Text |  |  |
| RouteWaypoints_Items | Table |  |  |
| SatelliteView | Boolean |  |  |
| ShapeColors | Text |  |  |
| ShapeDrawing | Boolean |  |  |
| ShapeEditingDeleting | Boolean |  |  |
| ShapeGeoJSONObjects | Text |  |  |
| ShapeLabels | Text |  |  |
| Shapes_Items | Table |  |  |
| ShowRoutePins | Boolean | `true` |  |
| ShowShapeLabels | Boolean | `true` |  |
| ShowShapes | Boolean | `true` |  |
| TabIndex | Number |  |  |
| Tooltip | Text |  |  |
| Transparency | Number |  |  |
| UseRouting | Boolean |  |  |
| Zoom | Boolean | `true` |  |

## Événements

OnChange, OnItemsChange, OnLoad, OnMapClick, OnRouteDirectionChange, OnSelect, OnShapeCreated, OnShapeDeleted, OnShapeEdited, OnShapeSelected

## Apparence

BorderColor, BorderRadius, BorderStyle, BorderThickness, ContentLanguage, PinColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Bounds | Record | Enregistrement qui définit les limites Nord, Sud, Est et Ouest actuelles de la carte. |
| CenterLocation | Record | Emplacement centre de la carte |
| ClickedLocation | Record | Emplacement activé de la carte |
| DeletedShape | Record | GeoJSON de forme unique de la dernière forme supprimée, ou GeoJSON de collection de formes vide si aucune forme n’a été supprimée. |
| GeocodedItems | Record | Emplacements géocodés de la carte |
| GeoJSON | Text | Liste des fonctionnalités sur la carte (au format GeoJSON de la collection de fonctionnalités). |
| RouteDirection | Record | Collection optimale d’itinéraires entre les points de repère source et de destination lorsque l’itinéraire est activé. |
| RouteWaypoints_Selected | Record | Points de repère de l’itinéraire affichés sur la carte |
| RouteWaypoints_SelectedItems | Table | Points de repère de l’itinéraire affichés sur la carte |
| Selected | Record | Emplacements affichés sur la carte |
| SelectedItems | Table | Emplacements affichés sur la carte |
| SelectedShape | Record | GeoJSON de forme unique de la forme sélectionnée, ou GeoJSON de collection de formes vide si aucune forme n’est sélectionnée. |
| Shapes_Selected | Record | Ensemble de données spécifiant les formes à placer sur la carte. Colonne ShapeGeoJSONObjects obligatoire et colonnes Étiquette de la forme et Couleur de la forme facultatives. |
| Shapes_SelectedItems | Table | Ensemble de données spécifiant les formes à placer sur la carte. Colonne ShapeGeoJSONObjects obligatoire et colonnes Étiquette de la forme et Couleur de la forme facultatives. |
