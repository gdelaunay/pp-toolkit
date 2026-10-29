# ModernAttachments

Famille : Modernes.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AcceptedFileTypes | Table |  |  |
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| DropShadow | DropShadow : Bold, ExtraBold, Light, None, Regular, Semibold, Semilight | `DropShadow.Regular` | Ajoute un effet d’ombre autour du contrôle |
| DropZoneText | Text | `"Faites glisser les fichiers ici ou cliquez pour parcourir"` |  |
| Items | Table (Attachment) |  |  |
| MaxAttachments | Number | `10` |  |
| MaxAttachmentSize | Number | `10` |  |
| MaxAttachmentsText | Text | `"Nombre maximal de pièces jointes atteint"` |  |
| NoAttachmentsText | Text | `"Aucune pièce jointe"` |  |
| ShowFooter | Boolean | `true` |  |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnAddFile, OnError, OnRemoveFile, OnSelect, OnUndoRemoveFile

## Apparence

BasePaletteColor, BorderColor, BorderStyle, BorderThickness, ContentLanguage, Fill, Font, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, RadiusBottomLeft, RadiusBottomRight, RadiusTopLeft, RadiusTopRight

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Attachments | Table (Attachment) |  |
| AttachmentsCount | Number |  |
| IsUploading | Boolean |  |
| LastAddedFile | Record (Attachment) |  |
| LastError | Record |  |
| LastRemovedFile | Record (Attachment) |  |
| LastSelectedFile | Record (Attachment) |  |
