# App


## Propriétés

| Propriété | Type | Défaut | Description |
|---|---|---|---|
| BackEnabled | Boolean |  | Geste retour de l'appareil (Power Apps mobile) : écran précédent si activé, liste des apps sinon. |
| ConfirmExit | Boolean |  | Demande confirmation avant de fermer l'app. |
| ConfirmExitMessage | Text |  | Message de la confirmation de sortie. |
| Formulas | Formulas |  | Formules nommées, fonctions et types définis par l'utilisateur. |
| MinScreenHeight | Number |  | Hauteur minimale des écrans (app réactive). |
| MinScreenWidth | Number |  | Largeur minimale des écrans (app réactive). |
| SizeBreakpoints | Table |  | Seuils de largeur des tailles d'écran (Screen.Size). |
| StartScreen | Screen |  | Premier écran affiché. |
| Theme |  |  | Thème de l'app (ex. PowerAppsTheme). |

## Événements

OnError, OnStart

## Sorties

| Propriété | Type | Description |
|---|---|---|
| ActiveScreen | Screen | Écran affiché. |
| StudioVersion | Text | Version de Studio qui a publié l'app. |
