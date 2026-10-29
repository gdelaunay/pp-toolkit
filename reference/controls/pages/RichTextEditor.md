# RichTextEditor

Famille : Classiques.

Parents permis : DataCard, GroupContainer, Screen, TypedDataCard.

## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| AccessibleLabel | Text |  | Étiquette lue par les lecteurs d’écran. |
| Default | Text | `"Entrez du <strong>texte enrichi</strong> ici."` |  |
| DisplayMode | DisplayMode : Disabled, Edit, View | `DisplayMode.Edit` | État visuel et d'interaction du contrôle. |
| EnableSpellCheck | Boolean | `true` | Activez/désactivez la vérification orthographique. |
| TabIndex | Number |  | Spécifie l'ordre dans lequel le contrôle prend le focus quand l'utilisateur navigue avec la touche Tabulation. |

## Événements

OnChange

## Apparence

BorderColor, ContentLanguage, Size

## Position et taille

Height, Visible, Width, X, Y

Dans un conteneur AutoLayout : AlignInContainer, FillPortions, LayoutMaxHeight, LayoutMaxWidth, LayoutMinHeight, LayoutMinWidth.

Dans un conteneur GridLayout : LayoutGridColumnEnd, LayoutGridColumnStart, LayoutGridRowEnd, LayoutGridRowStart.

## Sorties

| Propriété | Type | Description |
|---|---|---|
| HtmlText | Text |  |
