# Attachments

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| AccessibleLabel | Text |  |
| AddAttachmentText | Text | `"Joindre un fichier"` |
| Default | Record |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| DropTargetBorderStyle | BorderStyle : Dashed, Dotted, None, Solid | `BorderStyle.Dotted` |
| DropTargetBorderThickness | Number | `2` |
| Items | Table |  |
| ItemSpacing | Number |  |
| MaxAttachments | Number | `6` |
| MaxAttachmentSize | Number | `10` |
| MaxAttachmentsText | Text | `"Le nombre maximal de fichiers est atteint."` |
| NoAttachmentsText | Text | `"Il n'y a aucun fichier joint."` |
| Reset | Boolean |  |
| TabIndex | Number |  |
| Tooltip | Text |  |

## Événements

OnAddFile, OnRemoveFile, OnUndoRemoveFile

## Apparence

AddAttachmentColor, AddedItemColor, AddedItemFill, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, DropTargetBackgroundColor, DropTargetBorderColor, DropTargetTextColor, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, HoverBorderColor, HoverColor, HoverFill, Italic, ItemColor, ItemDisabledColor, ItemDisabledFill, ItemErrorColor, ItemErrorFill, ItemFill, ItemHoverColor, ItemHoverFill, ItemPressedColor, ItemPressedFill, MaxAttachmentsColor, NoAttachmentsColor, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedColor, PressedFill, RemovedItemColor, RemovedItemFill, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| Attachments | Table |
