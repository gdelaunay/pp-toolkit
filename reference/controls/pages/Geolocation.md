# Geolocation

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AccessibleLabel | Text |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| distanceFilterMeters | Number | `10` |
| intervalMs | Number | `30000` |
| persistAcrossRestarts | Boolean |  |
| startTracking | Boolean |  |
| stopTracking | Boolean |  |
| Tooltip | Text |  |
| trackInBackground | Boolean |  |

## Apparence

backgroundColor, ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| accuracy | Number |
| altitude | Number |
| backgroundPermission | Boolean |
| errorCode | Text |
| errorMessage | Text |
| foregroundPermission | Boolean |
| heading | Number |
| isTracking | Boolean |
| latitude | Number |
| longitude | Number |
| notificationPermission | Boolean |
| speed | Number |
| timestampMs | Text |
| trackingStatus | Text |
