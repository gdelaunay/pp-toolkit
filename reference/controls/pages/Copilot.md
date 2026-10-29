# Copilot

Famille : Réalité mixte et IA.

Contient des contrôles enfants.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| BotSchemaName | Text |  | Permettre aux utilisateurs de modifier des bots dans Microsoft Copilot Studio |
| DataDescription | Text |  | Décrivez les données connectées. Cela permet à Copilot de renvoyer des réponses plus contextuelles. Par exemple : prospects de vente pour la région Nord. |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| Items | Table |  |  |
| UserName | Text | `User().FullName` |  |

## Événements

OnChange, OnSelect

## Apparence

ContentLanguage

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| ExternalWebsiteSource1 | Text | Ajouter jusqu’à 4 sites web externes à la mise en service de Copilot pour la recherche |
| ExternalWebsiteSource2 | Text | Ajouter jusqu’à 4 sites web externes à la mise en service de Copilot pour la recherche |
| ExternalWebsiteSource3 | Text | Ajouter jusqu’à 4 sites web externes à la mise en service de Copilot pour la recherche |
| ExternalWebsiteSource4 | Text | Ajouter jusqu’à 4 sites web externes à la mise en service de Copilot pour la recherche |
| Selected | Record | Contexte du jeu de données à ajouter à la commande d’un utilisateur |
| SelectedItems | Table | Contexte du jeu de données à ajouter à la commande d’un utilisateur |
