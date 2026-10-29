# DataWedgeScanner

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| Decoders | Text | `"EAN_8,EAN_13,UPC_A,UPC_E,CODE_128,CODE_39,CODE_93,CODABAR,QR_CODE,DATA_MATRIX,PDF_417,AZTEC,ITF,GS1_DATABAR"` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| EnableHardwareTrigger | Boolean | `true` |  |
| ProfileName | Text | `"PAM_DataWedgeScanner"` |  |
| Scanning | Boolean |  |  |
| TimeoutMs | Number | `30000` |  |

## Événements

OnError, OnScan, OnScanComplete

## Apparence

ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| EventData | Text | Dernier événement d’analyse ou d’erreur au format VALEUR\|TYPE (par exemple 12345\|EAN_13), ERREUR\|<code> ou FIN_SESSION\|<count>. Vide jusqu’au déclenchement du premier événement. |
| EventSeq | Number | Compteur monotone incrémenté à chaque événement, afin que vous puissiez détecter un événement même si deux analyses consécutives renvoient la même chaîne VALEUR\|TYPE. |
| IsConfigured | Boolean | Vrai lorsque le profil DataWedge actuel et l’association à l’application ont été correctement configurés. |
| IsScanning | Boolean | Vrai lorsqu’une analyse ponctuelle déclenchée par logiciel est active. |
| LastBarcode | Text | Valeur du code-barres de la dernière analyse réussie. Vide en cas d’erreur. |
| LastError | Text | Code d’erreur le plus récent (par exemple TIMEOUT, USER_CANCELLED). Vide en cas de réussite. |
| LastEventAt | Text | Timestamp UTC au format ISO 8601 de l’événement le plus récent (analyse, erreur ou fin de session). |
| LastScannedAt | Text | Timestamp UTC au format ISO 8601 de la dernière analyse réussie. |
| LastSessionScanCount | Number | Production de compatibilité réservée pour les analyses de session (JSON). |
| LastSource | Text | Origine du déclencheur de la dernière analyse (matériel ou logiciel). |
| LastSymbology | Text | Symbologie de l’analyse la plus récente (par exemple EAN_13). |
| ScanCount | Number | Nombre d’analyses réussies depuis la création du contrôle. |
| SessionScansJson | Text | Production de compatibilité réservée. Les sessions de traitement par lots en continu ne sont pas visibles par les créateurs dans cette version. |
