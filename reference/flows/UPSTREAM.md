# Sources du référentiel flows

`functions.json` et `builtins.json` sont générés depuis [Azure/LogicAppsUX](https://github.com/Azure/LogicAppsUX) (licence : [THIRD-PARTY-NOTICES.md](../../THIRD-PARTY-NOTICES.md)), commit `3593d9268d08ae4d0e7692e8f61e9c49f2c72071`. `core/wdl/expression.mjs` est un portage de son scanner et de son parser d'expressions.

- `functions.json` : `libs/designer-ui/src/lib/workflow/languageservice/templatefunctions.ts`. Les types et les paramètres optionnels viennent de la signature textuelle.
- `builtins.json` : manifestes de `libs/logic-apps-shared/src/designer-client-services/lib/{base,consumption}/manifests/`, indexés par type WDL (`Type` ou `Type/kind`). Seule la forme des entrées est gardée.

## Régénérer

```
git clone --depth 1 --filter=blob:none --sparse https://github.com/Azure/LogicAppsUX.git _upstream/logic-apps
git -C _upstream/logic-apps sparse-checkout set libs/logic-apps-shared/src/parsers/lib/expression libs/designer-ui/src/lib/workflow/languageservice libs/logic-apps-shared/src/designer-client-services/lib/base/manifests libs/logic-apps-shared/src/designer-client-services/lib/consumption/manifests
node scripts/flows-upstream.mjs
```

Pense ensuite à mettre à jour le commit ci-dessus.

## Connecteurs

`connectors.json` et les fiches de `connectors/` (Dataverse, Office 365 Outlook, Mail, SharePoint, Teams, Office 365 Users, OneDrive Entreprise, Approbations) viennent de l'API Power Apps, récupérés le 18/11/2026. Pour les rafraîchir, dans un projet de test : `pp flows connectors refresh` et `pp flows connectors get <nom…>`, puis copier `connectors/_list.json` en `connectors.json` et les fiches dans ce dossier.
