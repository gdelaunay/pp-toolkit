# Map

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AddressDataSource | Map.AddressDataSource : AzureMaps, BingMaps, Default | `"Default"` |
| Clustering | Boolean | `true` |
| Compass | Boolean | `true` |
| CurrentLocation | Boolean |  |
| CurrentLocationLatitude | Number |  |
| CurrentLocationLongitude | Number |  |
| DefaultLatitude | Number | `47.642967` |
| DefaultLocation | Boolean |  |
| DefaultLongitude | Number | `-122.126801` |
| DefaultZoomLevel | Number | `16` |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| InfoCards | Map.InfoCards : None, OnClick, OnHover | `"None"` |
| Items | Table |  |
| ItemsAddresses | Text |  |
| ItemsColors | Text |  |
| ItemsIcons | Text |  |
| ItemsLabels | Text |  |
| ItemsLatitudes | Text |  |
| ItemsLongitudes | Text |  |
| MapStyle | Map.MapStyle : GrayscaleDark, GrayscaleLight, HighContrastDark, HighContrastLight, Night, Road, RoadShadedRelief, Satellite, … | `"Road"` |
| Pitch | Boolean | `true` |
| RouteMaintainOrder | Boolean |  |
| RouteOptimization | Map.RouteOptimization : Distance, None, Time | `"None"` |
| RouteTravelMode | Map.RouteTravelMode : Car, Truck | `"Car"` |
| RouteWaypointsAddresses | Text |  |
| RouteWaypointsLabels | Text |  |
| RouteWaypointsLatitudes | Text |  |
| RouteWaypointsLongitudes | Text |  |
| RouteWaypoints_Items | Table |  |
| SatelliteView | Boolean |  |
| ShapeColors | Text |  |
| ShapeDrawing | Boolean |  |
| ShapeEditingDeleting | Boolean |  |
| ShapeGeoJSONObjects | Text |  |
| ShapeLabels | Text |  |
| Shapes_Items | Table |  |
| ShowRoutePins | Boolean | `true` |
| ShowShapeLabels | Boolean | `true` |
| ShowShapes | Boolean | `true` |
| TabIndex | Number |  |
| Tooltip | Text |  |
| Transparency | Number |  |
| UseRouting | Boolean |  |
| Zoom | Boolean | `true` |

## Événements

OnChange, OnItemsChange, OnLoad, OnMapClick, OnRouteDirectionChange, OnSelect, OnShapeCreated, OnShapeDeleted, OnShapeEdited, OnShapeSelected

## Apparence

BorderColor, BorderRadius, BorderStyle, BorderThickness, ContentLanguage, PinColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| Bounds | Record |
| CenterLocation | Record |
| ClickedLocation | Record |
| DeletedShape | Record |
| GeocodedItems | Record |
| GeoJSON | Text |
| RouteDirection | Record |
| RouteWaypoints_Selected | Record |
| RouteWaypoints_SelectedItems | Table |
| Selected | Record |
| SelectedItems | Table |
| SelectedShape | Record |
| Shapes_Selected | Record |
| Shapes_SelectedItems | Table |
