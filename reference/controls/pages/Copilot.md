# Copilot

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut |
|---|---|---|
| BotSchemaName | Text |  |
| DataDescription | Text |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` |
| Items | Table |  |
| UserName | Text | `User().FullName` |

## Événements

OnChange, OnSelect

## Apparence

ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type |
|---|---|
| ExternalWebsiteSource1 | Text |
| ExternalWebsiteSource2 | Text |
| ExternalWebsiteSource3 | Text |
| ExternalWebsiteSource4 | Text |
| Selected | Record |
| SelectedItems | Table |
