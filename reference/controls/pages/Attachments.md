# Attachments

Famille : Classiques.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| AddAttachmentText | Text | `"Joindre un fichier"` | Légende du bouton qui ajoute une pièce jointe. |
| Default | Record |  |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| DropTargetBorderStyle | BorderStyle : Dashed, Dotted, None, Solid | `BorderStyle.Dotted` |  |
| DropTargetBorderThickness | Number | `2` | Épaisseur ou largeur des bordures visuelles cibles de dépose. |
| Items | Table |  |  |
| ItemSpacing | Number |  |  |
| MaxAttachments | Number | `6` | Nombre maximal de pièces jointes autorisé. |
| MaxAttachmentSize | Number | `10` | Taille maximale d'un fichier que l'utilisateur peut charger, en mégaoctets. |
| MaxAttachmentsText | Text | `"Le nombre maximal de fichiers est atteint."` | Texte à afficher quand le nombre maximal de fichiers joints a été atteint. |
| NoAttachmentsText | Text | `"Il n'y a aucun fichier joint."` | Texte à afficher en l'absence de fichier joint. |
| Reset | Boolean |  |  |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |
| Tooltip | Text |  | Texte à afficher au pointage sur un objet visuel. |

## Événements

OnAddFile, OnRemoveFile, OnUndoRemoveFile

## Apparence

AddAttachmentColor, AddedItemColor, AddedItemFill, BorderColor, BorderStyle, BorderThickness, Color, ContentLanguage, DisabledBorderColor, DisabledColor, DisabledFill, DropTargetBackgroundColor, DropTargetBorderColor, DropTargetTextColor, Fill, FocusedBorderColor, FocusedBorderThickness, Font, FontWeight, HoverBorderColor, HoverColor, HoverFill, Italic, ItemColor, ItemDisabledColor, ItemDisabledFill, ItemErrorColor, ItemErrorFill, ItemFill, ItemHoverColor, ItemHoverFill, ItemPressedColor, ItemPressedFill, MaxAttachmentsColor, NoAttachmentsColor, PaddingBottom, PaddingLeft, PaddingRight, PaddingTop, PressedBorderColor, PressedColor, PressedFill, RemovedItemColor, RemovedItemFill, Size, Strikethrough, Underline

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| Attachments | Table |  |
