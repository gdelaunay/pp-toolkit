# IoTDeviceManager

Famille : Fluent V9.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AutoRefresh | Boolean | `true` |  |
| AutoRefreshMinutes | Number | `2` |  |
| Columns | Number | `1` |  |
| DefaultDeviceID | Text |  |  |
| DeviceID | Text |  | Définit l’ID d’appareil du contenu présenté |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| IoTCentralApplicationID | Text |  |  |
| Layout | IoTDeviceManager.Layout : Horizontal, Vertical | `"Vertical"` |  |
| SectionHeaderFontSize | Number | `16` |  |
| ShowCommands | Boolean | `true` |  |
| ShowDetails | Boolean | `true` |  |
| ShowProperties | Boolean | `true` |  |
| ShowRefreshButton | Boolean | `true` |  |
| ShowSectionHeaders | Boolean | `true` |  |
| ShowTelemetry | Boolean | `true` |  |
| SnapToColumns | Boolean |  |  |
| TabIndex | Number |  |  |
| Tooltip | Text |  |  |

## Événements

OnChange, OnCommandRun, OnDataRefresh

## Apparence

ButtonBorderColor, ButtonDisabledBorderColor, ButtonDisabledFillColor, ButtonDisabledTextColor, ButtonFillColor, ButtonHoverBorderColor, ButtonHoverFillColor, ButtonHoverTextColor, ButtonPressedBorderColor, ButtonPressedFillColor, ButtonPressedTextColor, ButtonTextColor, ContentLanguage, Font, FontSize, TextColor

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Commands | Record | Commandes de l’appareil présenté |
| Details | Record | Détails de l’appareil présenté |
| LastCommandResponse | Text | Valeur de réponse de la dernière commande exécutée |
| LastCommandRun | Text | Nom de la dernière commande exécutée |
| Properties | Record | Propriétés de l’appareil présenté |
| Telemetry | Record | Télémétrie de l’appareil présenté |
