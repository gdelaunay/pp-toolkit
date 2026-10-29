# Geolocation

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| distanceFilterMeters | Number | `10` |  |
| intervalMs | Number | `30000` |  |
| persistAcrossRestarts | Boolean |  |  |
| startTracking | Boolean |  |  |
| stopTracking | Boolean |  |  |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |
| trackInBackground | Boolean |  |  |

## Apparence

backgroundColor, ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| accuracy | Number | Précision horizontale de la dernière lecture, en mètres |
| altitude | Number | Altitude de la dernière lecture, en mètres (lorsqu’elle est disponible) |
| backgroundPermission | Boolean | État de l’autorisation d’accès à la localisation en arrière-plan |
| errorCode | Text | Code renseigné lorsque trackingStatus est en erreur |
| errorMessage | Text | Message lisible par l’utilisateur lorsque trackingStatus est en erreur |
| foregroundPermission | Boolean | État de l’autorisation d’accès à la localisation au premier plan |
| heading | Number | Direction du déplacement en degrés (lorsqu’elle est disponible) |
| isTracking | Boolean | Vrai lorsque le suivi en arrière-plan est actuellement actif |
| latitude | Number | Latitude de la dernière lecture, en degrés (mise à jour toutes les 10 secondes pendant le suivi) |
| longitude | Number | Longitude de la dernière lecture, en degrés (mise à jour toutes les 10 secondes pendant le suivi) |
| notificationPermission | Boolean | État accordé de l’autorisation de notification (POST_NOTIFICATIONS sur Android 13 ou version ultérieure, autorisation de notification sur iOS) |
| speed | Number | Vitesse de déplacement en mètres par seconde (lorsqu’elle est disponible) |
| timestampMs | Text | Millisecondes de l’époque Unix (UTC) correspondant à la capture de la dernière lecture, représentées sous forme de texte pour préserver toute la plage de valeurs. |
| trackingStatus | Text | L’une des valeurs suivantes : tracking, stopped, starting, stopping, error, unknown. La valeur unknown indique que le contrôle charge encore l’état natif. |
