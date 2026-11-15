# Catalogue des contrôles canvas

Propriétés valides par contrôle (types, défauts, enums, variantes, imbrication), lues par le validateur `pa-controls` des `*.pa.yaml`.

| Fichier | Contenu |
|---|---|
| `raw/*.md` | Sorties brutes de `describe_control` (serveur MCP `canvas-authoring`), une par contrôle ; `raw/_list.txt` : `list_controls`. Non versionnées : régénérées par `controls-dump.mjs` |
| `controls.json` | Catalogue parsé, généré depuis `raw/` |
| `index.md`, `pages/*.md` | Synthèse pour choisir ses contrôles : index par famille (modernes d'abord), une page par contrôle. Générés par `scripts/controls-index.mjs` |
| `app-screen.json` | App et Screen, écrits à la main (le MCP ne les décrit pas) : noms vérifiés par `compile_canvas`, types et descriptions de la doc officielle |

Par contrôle : `family` (React = modernes, Classic, FluentV9, MixedReality), `variant` / `layout` (mot-clé obligatoire ou non, valeurs), `nesting`, `inputs`, `autoLayoutInputs` (enfant d'un conteneur vertical ou horizontal), `gridLayoutInputs` (enfant d'un conteneur grille), `variantInputs.<variante>`, `outputs`. Une propriété : `type`, `default`, `enum` et `values`, `required`. Les descriptions des sorties de `describe_control` ne sont pas reprises (texte de Microsoft) ; seul `app-screen.json` en a.

Version : la dernière proposée par Studio au moment de l'extraction (les sorties ne donnent pas de numéro de version). Valeurs par défaut des textes dans la langue de Studio (français ici).

Limites : `variant.filtered` signale une liste de variantes réduite par Microsoft à celles « attendues pour les agents » : d'autres variantes existent. Exception : la galerie, complétée par `controls-parse.mjs` avec les 14 variantes `BrowseLayout_…_ver5.0` relevées dans Studio (chaque type de galerie du menu Insérer et chacune de ses dispositions), qui reprennent les propriétés de leur variante de base (`Vertical`, `Horizontal`, `VariableHeight`) ; sa liste est complète. Les composants (`Component`, `CodeComponent`) ne sont pas décrits : non vérifiés.

## Régénérer

Prérequis : SDK .NET 10 (`dnx`), une app ouverte dans Studio avec la coédition activée (Paramètres → Mises à jour → Coédition, enregistrer puis recharger).

```
node scripts/controls-dump.mjs <environment_id> <app_id> [login_hint]   # ~5 min, écrit raw/
node scripts/controls-parse.mjs                                         # raw/ → controls.json
node scripts/controls-index.mjs                                         # → index.md, pages/
```

`environment_id` et `app_id` se lisent dans l'URL Studio (`/e/<environment_id>/`, fin du paramètre `app-id`).
