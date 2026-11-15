# DataWedgeScanner

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| Decoders | Text | `"EAN_8,EAN_13,UPC_A,UPC_E,CODE_128,CODE_39,CODE_93,CODABAR,QR_CODE,DATA_MATRIX,PDF_417,AZTEC,ITF,GS1_DATABAR"` |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| EnableHardwareTrigger | Boolean | `true` |
| ProfileName | Text | `"PAM_DataWedgeScanner"` |
| Scanning | Boolean |  |
| TimeoutMs | Number | `30000` |

## Événements

OnError, OnScan, OnScanComplete

## Apparence

ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| EventData | Text |
| EventSeq | Number |
| IsConfigured | Boolean |
| IsScanning | Boolean |
| LastBarcode | Text |
| LastError | Text |
| LastEventAt | Text |
| LastScannedAt | Text |
| LastSessionScanCount | Number |
| LastSource | Text |
| LastSymbology | Text |
| ScanCount | Number |
| SessionScansJson | Text |
