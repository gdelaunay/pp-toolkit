## User

Item 3 de ROADMAP.md (module de tests), à faire dans un git worktree sur une branche `tests` : un autre agent travaille sur main (validateur des colonnes formule, engine/fx/).

Objectif : écrire les tests d'une canvas app en YAML dans le toolkit (format documenté et validé, comme tables/*.yaml), puis les injecter dans l'app sous forme de tests Test Studio, à lancer depuis Power Apps Studio. Les exécuter en local serait un bonus.

Déjà établi :
- Test Engine (`pac test run`) est déprécié depuis avril 2026, on ne l'utilise pas. Test Studio n'est pas déprécié.
- pa.yaml v3.0 interdit AppTest/TestCase/TestSuite (reference/schemas/pa.schema.yaml) : les tests ne peuvent vivre que dans le .msapr (msapp\Controls\*.json).
- Le .msapr se réécrit déjà via core/zip.mjs (voir pp apps sync, docs/canvas.md).
- Aucune app de apps/ ne contient de test pour l'instant. Il faut une app avec un test créé dans Studio, puis un pp pull, pour relever le format.

Commence par me proposer une conception (format YAML, commandes, validation) et ce dont tu as besoin de mon côté dans Studio.


ok j'aimerais que tu fasse ça, tu es sur un worktree git séparé de main, je sais pas comment ç amarche, je te laisse gérer ça lol

**Tool Call: git switch -c tests 2>&1; git log --oneline -1; ls; sed -n '1,200p' ROADMAP.md | grep -n -A15 -i "^.*3\." | head -40; ls docs tables core 2>/dev/null | head -50**
Status: Failed

Terminal:
```
The user doesn't want to proceed with this tool use. The tool use was rejected (eg. if it was a file edit, the new_string was NOT written to the file). STOP what you are doing and wait for the user to tell you how to proceed.

Note: The user's next message may contain a correction or preference. Pay close attention — if they explain what went wrong or how they'd prefer you to work, consider saving that to memory for future sessions.
```


## User

[Request interrupted by user for tool use]

## User

ah et évidemment, pars toujours de la doc microsoft comme base stp, on ne devine pas des trucs. ah et j'ai claude in chrome qui a accès au studio power apps / au maker piower platform, si besoin de ça, faut que tu me fasse une fiche de dev, je lancerais une autre session claude qui pprendra cette fiche en input et je te reflireais son output!!

**Tool Call: Write C:\\Users\\delaunayg\\.claude\\projects\\C\-\-Users\-delaunayg\-Documents\-D\-veloppement\-pp\-toolkit\\memory\\doc\-microsoft\-base.md**
Status: Completed

Diff: C:\Users\delaunayg\.claude\projects\C--Users-delaunayg-Documents-D-veloppement-pp-toolkit\memory\doc-microsoft-base.md
```
---
name: doc-microsoft-base
description: Toujours partir de la doc Microsoft Learn comme base, ne rien deviner
metadata:
  type: feedback
---

Toujours partir de la doc Microsoft (Microsoft Learn MCP) avant de concevoir ou d'affirmer un format/comportement Power Platform. On ne devine pas.

**Why:** l'utilisateur l'a exigé explicitement (conception du module de tests Test Studio).
**How to apply:** chercher/fetch la doc MS d'abord, citer les URLs ; ce qui n'est pas documenté se vérifie (Studio, pull) plutôt que s'invente. Voir [[fiche-dev-chrome]].

```


**Tool Call: Write C:\\Users\\delaunayg\\.claude\\projects\\C\-\-Users\-delaunayg\-Documents\-D\-veloppement\-pp\-toolkit\\memory\\fiche\-dev\-chrome.md**
Status: Completed

Diff: C:\Users\delaunayg\.claude\projects\C--Users-delaunayg-Documents-D-veloppement-pp-toolkit\memory\fiche-dev-chrome.md
```
---
name: fiche-dev-chrome
description: Actions dans Power Apps Studio / maker portal = rédiger une fiche de dev pour une session Claude in Chrome
metadata:
  type: feedback
---

L'utilisateur a une session Claude in Chrome avec accès à Power Apps Studio et au maker Power Platform. Quand j'ai besoin d'une action ou d'une observation là-bas, j'écris une fiche de dev autonome (objectif, étapes précises, ce qu'il faut relever et rapporter) ; il la donne à l'autre session et me recopie la sortie.

**Why:** demande explicite de l'utilisateur.
**How to apply:** fiche autosuffisante (l'autre session n'a pas mon contexte), sortie attendue au format exploitable. Voir [[signaler-blocages-studio]], [[doc-microsoft-base]].

```


**Tool Call: cd "C:/Users/delaunayg/Documents/Développement/worktrees/pp-toolkit/focal-fern/pp-toolkit" && echo "- [Doc Microsoft d'abord](doc-microsoft-base.md) — partir de Microsoft Learn, ne rien deviner
- [Fiche de dev pour Chrome](fiche-dev-chrome.md) — actions Studio/maker via fiche pour une session Claude in Chrome" >> "C:/Users/delaunayg/.claude/projects/C--Users-delaunayg-Documents-D-veloppement-pp-toolkit/memory/MEMORY.md" && git switch -c tests && git status -sb | head -1**
Status: Completed

Terminal:
```
Switched to a new branch 'tests'
## tests




```


## Assistant

Branche `tests` créée dans le worktree. Je relève le contexte du repo et la doc Microsoft en parallèle.

**Tool Call: ls; ls docs tables core bin 2>/dev/null; grep -n "" ROADMAP.md | sed -n '1,80p'**
Status: Completed

Terminal:
```
README.md
ROADMAP.md
cli
components
core
docs
engine
package-lock.json
package.json
pp.config.example.json
reference
scripts
templates
validators
core:
auth.mjs
canvas-datasources.mjs
canvas-settings.mjs
dataverse.mjs
fs.mjs
languages.mjs
pac.mjs
project.mjs
prompt.mjs
solution.mjs
tables-pull.mjs
tables.mjs
yaml-schema.mjs
zip.mjs

docs:
canvas.md
powerfx.md
tables.md
1:# Roadmap
2:
3:## État actuel
4:
5:- Cycle complet pull → validate → pack → push / check opérationnel.
6:- Composants : canvas apps uniquement ([docs/canvas.md](docs/canvas.md)).
7:  - Validation sans Studio, vérifiée contre son compilateur (`compile_canvas`) : `pa-yaml-schema` (schéma pa.yaml v3.0), `pa-controls` (catalogue `reference/controls/`), `pa-qa` (`QAChecks.md`), `pa-formulas` (typage Power Fx, moteur `engine/fx/`, [docs/powerfx.md](docs/powerfx.md)), `pa-datasources`, `pa-settings`.
8:  - `pp apps new` (app vide depuis le modèle, tablette ou téléphone), `pp apps add-table` / `sync` (tables Dataverse et réglages de l'app écrits dans le `.msapr`).
9:- Tables Dataverse : `pp tables` / `apply` / `pull` depuis `tables/*.yaml`, validateur `tables-schema` ([docs/tables.md](docs/tables.md)).
10:- Connexions : profil pac et session az vérifiés, login proposé s'il manque.
11:- Démarrage d'un projet : sous-module `.pp/` puis `pp init` interactif (profil, env, solution et éditeur existants ou nouveaux, `.zed/`, `.gitignore`, `tables/_exemple.yaml`).
12:- Le repo sert aussi de projet de test (`pp.config.json`, `solutions/`, `apps/`, `tables/` ignorés par Git).
13:
14:## Prochaines étapes
15:
16:1. **Actions liées aux tables** dans les canvas apps (`WadlMetadata`, `CdsActionInfo` : WADL de Contacts), générées par `pp apps sync`.
17:2. **Bibliothèques de composants** : composant de solution à part entière, partagé entre apps. Pull (unpack, sources), validation, références dans les apps qui l'importent et mise à jour, typage des instances. À terme, utilisables comme modèles.
18:3. **Validateur des colonnes formule** : typage Power Fx local des `Formula` de `tables/*.yaml`, avant l'apply (aujourd'hui seul Dataverse les valide). Moteur `engine/fx/` avec un profil « colonne formule » : sous-ensemble de fonctions permis, restrictions d'arguments (pas de `Text()` sur une date ni un choix…), colonnes de la table et des lookups typées d'après le YAML et l'environnement, type du résultat comparé à `AttributeType`. Règles à relever contre Dataverse (PUT de `FormulaDefinition`, messages d'erreur).
19:4. **Module de tests** : tests d'interface avec Power Apps Test Engine (`pac test run`). Scénarios en YAML (étapes en Power Fx : `Select`, `Assert`…), exécutés dans un navigateur sur l'app publiée. Captures d'écran (`Screenshot`, vidéo, ou Playwright via les fonctions `Preview`) pour vérifier le rendu, par l'IA ou un humain.
20:
21:Moteur Power Fx, à compléter :
22:- **Mode compatibilité** : `CountRows({a:1})` (record pour une table) non signalé.
23:
24:## Power Automate
25:
26:Les flows sont extraits en JSON par `pp pull` : il ne manque que des validateurs.
27:
28:- **Création de flows** (`pp flows new <Nom>`) : depuis des modèles (`templates/flows/` : déclencheur manuel, planifié, sur une table Dataverse), JSON écrit dans `Workflows/` de la solution et déclaré dans `customizations.xml`, puis `pp push`. Difficulté : les références de connexion, sans lesquelles le flow importé ne s'active pas.
29:
30:## Pistes
31:
32:- **Modèles** : plusieurs modèles au choix à la création, pour tous les types de composants réutilisables : canvas apps (`pp apps new --template`), composants, écrans, flows, tables… Le toolkit fournit le mécanisme, chaque dev y met ses propres modèles (une bibliothèque de composants peut en être un). Voir aussi `pac canvas create` (app générée depuis une table).
33:- **Référence des contrôles générée** depuis `reference/controls/controls.json`, hiérarchisée pour qu'un dev ou un agent choisisse vite ses contrôles sans parcourir 3 000 propriétés (index par famille et par usage, modernes d'abord, puis une page par contrôle).
34:- **Référentiel enrichi** avec la doc Microsoft, utilisable par les devs comme par l'IA. Base : `_upstream/canvas-apps/references/` (ControlGuide : enums, propriétés divergentes, versions ; dépannage Layout, GridLayout, Power Fx ; table d'erreurs de YamlSyntax).
35:- **Formulaires et vues** des tables : y placer les colonnes créées par `pp tables`.
36:- **`pp release`** : version, pack managed, import avec un fichier de settings par environnement (`pac solution create-settings`).
37:- **Rôles de sécurité** : rôles et privilèges par table, déclarés en YAML, sur le modèle de `pp tables`.
38:- **Données** : `pp data push` (upsert depuis CSV/YAML sur les clés alternatives) et `pp data pull` (ou requêtes), pour déboguer et inspecter l'existant avant de générer des données de test. Technique à choisir : Web API Dataverse, `pac power-fx`…
39:- **`pp doc`** : Markdown et diagramme ER (Mermaid) générés depuis `tables/*.yaml` et les apps.
40:- **`pp diff`** : comparer la solution entre deux environnements, ou avec Git.
41:- **Variables d'environnement et références de connexion** : les déclarer et les vérifier. Prérequis de `pp release` et des connecteurs dans les canvas apps.
42:- **Tables, modifications destructives** : mode explicite (`--destructive`, avec confirmation) pour supprimer une colonne, changer un type…
43:- **Tables, logique** : règles métier.
44:- **Contexte pour l'IA** : résumé du projet généré automatiquement (tables, apps, écrans, variables), lu par l'IA avant de coder. Rejoint `pp doc`.
45:- Lointain : composants PCF, apps model-driven (sitemap, formulaires, vues), plugins .NET, ressources web.
```


**Tool Call: mcp__claude_ai_Microsoft_Learn__microsoft_docs_search**
Status: Completed

{"results":[{"title":"Working with Test Studio","content":"# Working with Test Studio\n## Record a test case\n2. Select **Insert a step above** from the top menu or by selecting the option from the active row. This action creates an empty step.\n ![Insert step.](https://learn.microsoft.com/power-apps/maker/canvas-apps/media/working-with-test-studio/insert-step-above.png)\n Note\n When you select **Insert step above**, a new blank step is added above the current step. You can also use **Assert**, **SetProperty**, **Select** or **Trace** actions instead. This adds a step with a respective action formula that you can edit.\n3. Update the step description. For example, \"Count Kudo in database\".\n4. Enter an expression or formula into the action input to count the records in the database before executing the test.\n You can use any supported expression. You can also query any data sources, collections, variables, or run flows that are contained in your app, and create new global variables or collections to use in your tests.\n```power\n Set(kudosBeforeTest, CountRows(Filter(Kudos, Receiver.Email = \"someone@example.com\")))\n```\n ```\n5. Select Step 2 or the step above which you want to insert a new step.\n6. Select **Insert a step above** from the top menu or by selecting the option from the active row. This action creates an empty step.\n7. Enter an expression or formula in the action input to [Trace](https://learn.microsoft.com/power-apps/maker/canvas-apps/functions/function-trace) and write the *kudosBeforeTest* value to test the results record.\n```power\n Trace(\"kudosBeforeTest : \" & kudosBeforeTest);\n```\n ![Kudos before test.](https://learn.microsoft.com/power-apps/maker/canvas-apps/media/working-with-test-studio/kudos-before-test.png)\n8. Go to the bottom of the test case and insert a new step to count the records in the database after the test has completed.\n```power\n Set(kudosAfterTest, CountRows(Filter(Kudos, Receiver.Email = \"someone@example.com\")))\n```\n ```\n9. Add a final step to validate that the record count in the database has increased by a count of 1, and enter the following assertion action to verify:\n```power\n Assert(kudosAfterTest = kudosBeforeTest + 1, \"Kudos count incorrect. Expected : \" & kudosBeforeTest + 1  & \" Actual :\" & kudosAfterTest)\n```\n ![Kudos after test assert.](https://learn.microsoft.com/power-apps/maker/canvas-apps/media/working-with-test-studio/kudos-after-test-assert.png)\n10. Save the test case from the top-right menu in Test Studio.","contentUrl":"https://learn.microsoft.com/power-apps/maker/canvas-apps/working-with-test-studio#record-a-test-case"},{"title":"Working with Test Studio","content":"# Working with Test Studio\n## Processing test results\n```power\n  MyTestResultsFlow.Run(JSON(TestCaseResult))\n```\n2. Email your results.\n```power\n  Office365.SendMailV2(\"someone@example.com\", \"Test case results\", JSON(TestCaseResult, JSONFormat.IndentFour))\n```\n3. Receive an app notification of the test result.\n  For example, receive a notification after the test completes when playing the test in a browser, outside of Test Studio.\n```power\n  Notify(TestCaseResult.TestCaseName & \" : \"\n          & If( TestCaseResult.Success\n              , \" Passed\"\n              , TestCaseResult.TestFailureMessage)\n          ,If(  TestCaseResult.Success\n              , NotificationType.Success\n              , NotificationType.Error)\n  )\n```\n## Test Functions\nIn addition to the [functions](https://learn.microsoft.com/power-apps/maker/canvas-apps/formula-reference) available in Power Apps, the following are common functions that you'll typically use when authoring tests:\n1. [Select](https://learn.microsoft.com/power-apps/maker/canvas-apps/functions/function-select)\n2. [SetProperty](https://learn.microsoft.com/power-apps/maker/canvas-apps/functions/function-setproperty)\n3. [Assert](https://learn.microsoft.com/power-apps/maker/canvas-apps/functions/function-assert)\n4. [Trace](https://learn.microsoft.com/power-apps/maker/canvas-apps/functions/function-trace)","contentUrl":"https://learn.microsoft.com/power-apps/maker/canvas-apps/working-with-test-studio#processing-test-results"},{"title":"SetProperty function","content":"# SetProperty function\n**Applies to:**![](https://learn.microsoft.com/power-platform/power-fx/reference/media/yes-icon.svg) Canvas apps![](https://learn.microsoft.com/power-platform/power-fx/reference/media/yes-icon.svg) Model-driven apps\nThe SetProperty function simulates interactions with input controls as if the user had entered or set a value on the control. This function is only available if you are writing tests in the Power Apps Test Studio. The following properties can be set using the SetProperty function.\nImportant\n**Assert** function is only available for Test Studio in Power Apps.\n## Syntax\n*SetProperty(Control Property, value)*\n1. *Control Property* – Required. The control property to set on behalf of the user.\n2. *Value* – Required. The value of the property to set on behalf of the user.","contentUrl":"https://learn.microsoft.com/power-platform/power-fx/reference/function-setproperty"},{"title":"Assert function","content":"# Assert function\n**Applies to:**![](https://learn.microsoft.com/power-platform/power-fx/reference/media/yes-icon.svg) Canvas apps\nAn assertion is a condition or an expression that evaluates to true or false in a test. If the expression returns false, the test case will fail. Assertions are used to validate the expected result of a test or test step, against the actual result and to fail the test if the condition is false. Assertions can be used to validate the state of controls in your app such as label values, list box selections and other control properties.\nImportant\n**Assert** function is only available for Test Studio in Power Apps.\nAssertion messages, for both passed and failed assertions, are also contained in a Traces table in the TestCaseResult record.\n## Syntax\n*Assert(expression, message)*\n1. *Expression* – Required. An expression that evaluates to true or false.\n2. *Message* – Not Required. A message that describes the assertion failure.\n## Examples\n`Assert(lblResult.Text = \"Success\", \"lblResult value Expected : Success , Actual : \" & lblResult.Text)``Assert(ListBox1.Selected.Value = \"Success\", \"ListBox1 selection Expected : Success, Actual : \" & ListBox1.Selected.Value)``Assert(kudosAfterTest = kudosBeforeTest + 1, \"Kudos count. Expected : \" & kudosBeforeTest + 1 & \" Actual :\" & kudosAfterTest)`\n### See Also\n[Test Studio Overview](https://learn.microsoft.com/en-us/power-apps/maker/canvas-apps/test-studio)[Working with Test Studio](https://learn.microsoft.com/en-us/power-apps/maker/canvas-apps/working-with-test-studio)","contentUrl":"https://learn.microsoft.com/power-platform/power-fx/reference/function-assert"},{"title":"Working with Test Studio","content":"# Working with Test Studio\n## Processing test results\n6. *TestsPassed* – the number of test cases that completed successfully in the suite.\n7. *TestsFailed* - the number of test cases that failed in the suite.\nIn this quickstart, you'll create two custom tables in the Dataverse database to store the test results by customizing the **OnTestCaseComplete** and **OnTestSuiteComplete** properties:\n1. Select **Test** in the left pane or **View** on the suite header.\n ![Test or view set property.](https://learn.microsoft.com/power-apps/maker/canvas-apps/media/working-with-test-studio/test-or-view-to-set-property.png)\n2. Select the **OnTestCaseComplete** action.\n3. Input an expression to process the results of your test. The following sample saves each test case's results to the custom AppTestResults table in Dataverse. The test results can optionally be stored to SQL, SharePoint, or any other data source. You might need to set or increase the Trace field in your data source as required.\n Note\n The following samples connect to Microsoft Dataverse. You can create a [simple app](https://learn.microsoft.com/power-apps/maker/canvas-apps/data-platform-create-app) or [build an app from scratch](https://learn.microsoft.com/power-apps/maker/canvas-apps/data-platform-create-app-scratch) using Dataverse. Also, refer to the [Patch](https://learn.microsoft.com/power-apps/maker/canvas-apps/functions/function-patch) function reference for more details to modify records of a data source used in the following samples.\n ![OnTestCaseComplete example.](https://learn.microsoft.com/power-apps/maker/canvas-apps/media/working-with-test-studio/ontestcasecomplete-example.png)\n4. Select the **OnTestSuiteComplete** action.\n5. Input an expression to process the results of your test. In the following sample, you'll save each test suite's results to the custom AppTestSuiteResults table in Dataverse.\n```power\n //Save to Dataverse\n Patch(AppTestSuiteResults\n     , Defaults(AppTestSuiteResults)\n     , {\n          TestSuiteId: TestSuiteResult.TestSuiteId\n          ,TestSuiteName: TestSuiteResult.TestSuiteName\n          ,StartTime: TestSuiteResult.StartTime\n          ,EndTime: TestSuiteResult.EndTime\n          ,TestPassCount: TestSuiteResult.TestsPassed\n          ,TestFailCount: TestSuiteResult.TestsFailed\n     }\n );\n```\n ![OnTestSuiteComplete example.](https://learn.microsoft.com/power-apps/maker/canvas-apps/media/working-with-test-studio/ontestsuitecomplete-example.png)\nOther examples of expressions you could use in these properties are:\n1. Send results to a flow in Power Automate.","contentUrl":"https://learn.microsoft.com/power-apps/maker/canvas-apps/working-with-test-studio#processing-test-results"},{"title":"Migrate from Power Apps Test Engine","content":"# Migrate from Power Apps Test Engine\n## Step 2: Map your test structure\n### Test Engine YAML\nA typical Test Engine test definition looks like this.\n```yaml\ntestSuite:\n  testSuiteName: OrdersTests\n  testCases:\n    - testCaseName: CreateOrder\n      testSteps: |\n        Select(AddButton);\n        SetProperty(OrderNumberInput, \"ORD-TEST\");\n        Select(SaveButton);\n        Assert(Label1.Text = \"Saved\");\n```\n### Playwright TypeScript equivalent\nHere's the same test rewritten by using Playwright and the Power Platform toolkit.\n## Step 3: Map control selectors\nTest Engine uses control names from Power Apps Studio directly in YAML. In Playwright, use `data-control-name` attributes with the same values:\n| Test Engine | Playwright| \n|  --- | ---  |\n| `Select(MyButton)` | `canvasFrame.locator('[data-control-name=\"MyButton\"] [role=\"button\"]').click()` |\n| `SetProperty(MyInput, \"text\")` | `canvasFrame.locator('input[aria-label=\"My Label\"]').fill(\"text\")` |\n| `Assert(MyLabel.Text = \"x\")` | `expect(canvasFrame.locator('[data-control-name=\"MyLabel\"]')).toHaveText(\"x\")` |\n| `Select(GalleryItem)` | `canvasFrame.locator('[data-control-part=\"gallery-item\"]').filter({ hasText: 'x' }).click()` |\n\nTip\nTo find the `data-control-name` value for a control, open the app in play mode, open DevTools (**F12**), and inspect the element. The value matches the control name you set in Power Apps Studio.\n## Step 4: Map environment variables\nTest Engine uses an `environmentVariables` section in YAML. Move these values to your `.env` file:\n```yaml\n# Test Engine YAML\nenvironmentVariables:\n  - name: appUrl\n    value: https://apps.powerapps.com/play/...\n```\n```ini\n# packages/e2e-tests/.env\nCANVAS_APP_URL=https://apps.powerapps.com/play/...\n```","contentUrl":"https://learn.microsoft.com/power-platform/developer/playwright-samples/migration-guide#step-2-map-your-test-structure"},{"title":"Working with Test Studio","content":"# Working with Test Studio\nIn this quickstart, you'll create tests for a canvas app called Kudos. You can also explore and discover testing concepts and apply them to writing tests for your own canvas apps. The sample Kudos app is part of a suite of employee engagement apps available to download from [Employee Experience Starter Kit](https://powerapps.microsoft.com/en-us/blog/powerapps-employee-experience-starter-kit).\nWatch this video to learn how to work with Test Studio:\n## Open Test Studio\n1. Sign in to [Power Apps](https://make.powerapps.com).\n2. Create a [new app](https://learn.microsoft.com/power-apps/maker/canvas-apps/get-started-test-drive) or [edit an existing app](https://learn.microsoft.com/power-apps/maker/canvas-apps/edit-app).\n3. Save your app to Power Apps to open Test Studio.\n Note\n You must save an app before you can write tests for the app.\n4. Select **Advanced tools** in the left navigation.\n5. Select **Open tests** to open the Test Studio for this application. This action opens Test Studio in a new browser tab.\n ![Open Test Studio.](https://learn.microsoft.com/power-apps/maker/canvas-apps/media/working-with-test-studio/open-tests.png)\nNote\nTests are published and stored in the app package. Exporting and importing a canvas app package to another environment will also include all the test definitions such as test suites and test cases you have created.\n## Create a test suite\nBy default, a test suite and test case are created for you in Test Studio. Test suites are used to organize your test cases. An app can contain one or more test suites. You can use the default test suite and case to begin writing your tests immediately or create a new test suite.\n1. Select **New suite**.\n2. Update the **Test suite name and description** by selecting the fields on the main grid.\n ![New test suite.](https://learn.microsoft.com/power-apps/maker/canvas-apps/media/working-with-test-studio/new-test-suite.png)\n## Create a test case\nDepending on how you want to organize or group your tests, you can create multiple test cases in a test suite. Each case can test a specific feature or a subset of functionalities in your app.\n1. Select a test suite.\n2. Select **New Case** in the top menu to create a new case.\n3. Update the **Test case name and description** by selecting the fields on the main grid.\n![New test case.](https://learn.microsoft.com/power-apps/maker/canvas-apps/media/working-with-test-studio/new-test-case.png)","contentUrl":"https://learn.microsoft.com/power-apps/maker/canvas-apps/working-with-test-studio"},{"title":"Working with Test Studio","content":"# Working with Test Studio\n## Setup your tests\nThe **OnTestCaseStart** property of a Test Suite can be used to setup your test. The expression entered for this property triggers for every test case in a suite before the case begins executing. **OnTestCaseStart** helps you avoid writing the same test steps at the beginning of every case. You can customize this property to run set up tasks that are common to all cases in the suite such as:\n1. Always starting test execution from the first screen.\n2. Initializing common collections or variables.\n3. Fetching test data from a data source for the current executing test\nThe **TestCaseInfo** record contains details for the current test that is executing. It contains the following properties:\n1. *TestCaseName* – the name of the test case.\n2. *TestCaseDescription* – the description of the test case.\n3. *TestCaseId* – the ID of the test case.\n4. *TestSuiteName* – the test suite name that the case belongs to.\n5. *TestSuiteDescription* – the description of the test suite.\n6. *TestSuiteId* – the test suite ID that the case belongs to.\nIn the below example, you'll customize the **OnTestCaseStart** property so every test case begins from the first screen in your app. You'll also fetch the test data from a data source that can be referenced in the steps for the test case.\n1. Select **Test** in the left pane or **View** on the suite header.\n ![Test or view set property.](https://learn.microsoft.com/power-apps/maker/canvas-apps/media/working-with-test-studio/test-or-view-to-set-property.png)\n2. Select the **OnTestCaseStart** action.\n3. Input an expression to Navigate to first screen and fetch the test data for your test.\n```power\n //Start every cases on the first screen in the Kudos app\n Navigate('Dashboard Screen');\n\n //Initialize my test data for the current case. \n Set(currentTestData, LookUp(KudosTestData, TestCase = TestCaseInfo.TestCaseName));\n\n //Set kudosBeforeTest to 0\n Set(kudosBeforeTest, 0)\n```\n ![OnTestCaseStart example.](https://learn.microsoft.com/power-apps/maker/canvas-apps/media/working-with-test-studio/ontestcasestart-example.png)","contentUrl":"https://learn.microsoft.com/power-apps/maker/canvas-apps/working-with-test-studio#setup-your-tests"},{"title":"Test Studio","content":"# Test Studio\n## Test Studio terminology\nThe following section explains key Test Studio terminology.\n### Test cases\nTest cases are made up of a series of instructions or actions, called test steps. Test cases are executed to validate that your app, or specific features in your app, is working as you expect. For example, in an Expense app, you would like to ensure that only expenses with associated actual cost can be submitted. A test case can help verify that this condition or requirement is always met.\nIn Test Studio, test steps are written using the Power Apps expression language. Test expressions can consist of both the functions available when building your app and additional expressions to support automated testing.\n### Test suites\nTest suites are used to organize or group test cases together. As the number of test cases in the app grows, you might consider organizing the test cases in specific features or functionality. For example, you might have one test suite with test cases to validate expense report submissions and another test suite that focuses just on expense approvals.\nTest cases contained in test suites are run sequentially. The app state is persisted across all test cases in a suite. For example, if you have a test case that completes on Screen 5 in your app, the next test case in your test suite will begin running from Screen 5. It allows you to break down a complex test scenario into multiple test cases within a single suite, and the state is shared across all test cases. If your second test case expects to begin at the start screen of the app, you can navigate to the start screen as the first step in your test case. It's important to remember that the app is not reloaded at the beginning of every test case in a test suite when planning your test execution.\n### Test assertions\nEvery test case should have an expected result. To validate the expected result of a test against the actual result of your test, you can write test assertions. An assertion is an expression that evaluates to true or false in the test. If the expression returns false, the test case will fail.\nIn the expense app example above, you can write an assertion to validate whether an expense report is created with an expense line item having zero cost associated.","contentUrl":"https://learn.microsoft.com/power-apps/maker/canvas-apps/test-studio#test-studio-terminology"},{"title":"Trace function","content":"# Trace function\n**Applies to:**![](https://learn.microsoft.com/power-platform/power-fx/reference/media/yes-icon.svg) Canvas apps![](https://learn.microsoft.com/power-platform/power-fx/reference/media/yes-icon.svg) Copilot Studio![](https://learn.microsoft.com/power-platform/power-fx/reference/media/yes-icon.svg) Model-driven apps![](https://learn.microsoft.com/power-platform/power-fx/reference/media/yes-icon.svg) Power Platform CLI![](https://learn.microsoft.com/power-platform/power-fx/reference/media/yes-icon.svg) Dataverse functions\nOften there is a lot of logic working behind the scenes in an app. Sometimes the impact is obvious, for example, a control's value or color changes, confirming the logic operated correctly. However, sometimes it isn't obvious and it can be difficult to visualize and understand what is happening inside the app. Use the **Trace** function to record diagnostic information from behind the scenes, creating a timeline of what actually happened, to better understand how your app is operating and to help debug issues.\nWhen used in Power Apps, the output from **Trace** appears in the [Power Apps Live Monitor](https://learn.microsoft.com/en-us/power-apps/maker/monitor-overview) tool along with other app activities. If you allowed your app to send telemetry data to [Azure Application Insights](https://learn.microsoft.com/en-us/power-apps/maker/canvas-apps/application-insights), the **Trace** function can also be used to send information to your Application Insights resource. **Trace** can only be used in [behavior formulas](https://learn.microsoft.com/power-platform/power-fx/imperative) - to trace values from data properties, you need to use alternatives such as [debug buttons](https://learn.microsoft.com/en-us/troubleshoot/power-platform/power-apps/create-and-use-apps/monitor-debugging-canvas-apps#trace-data-property-values-by-using-debug-buttons).\nWhen used with [Test Studio](https://learn.microsoft.com/en-us/power-apps/maker/canvas-apps/test-studio), **Trace** is an optional expression that can be used to provide additional information in your test results from the **OnTestCaseComplete** event. **Trace** event messages are combined with passed and failed assertion messages in the **Traces** table of the **TestCaseResult** record. The **Traces** table has two properties, **Message** and **Timestamp**. Trace information used in tests will also be recorded in Application Insights. Test trace information isn't be available in the Live Monitor tool as the Live Monitor is connected to the app when played from the Power Apps Studio.","contentUrl":"https://learn.microsoft.com/power-platform/power-fx/reference/function-trace"}]}

**Tool Call: mcp__claude_ai_Microsoft_Learn__microsoft_docs_fetch**
Status: Completed

# Working with Test Studio

In this quickstart, you'll create tests for a canvas app called Kudos. You can also explore and discover testing concepts and apply them to writing tests for your own canvas apps. The sample Kudos app is part of a suite of employee engagement apps available to download from [Employee Experience Starter Kit](https://powerapps.microsoft.com/en-us/blog/powerapps-employee-experience-starter-kit).

Watch this video to learn how to work with Test Studio:

## Open Test Studio

1. Sign in to [Power Apps](https://make.powerapps.com).
2. Create a [new app](get-started-test-drive) or [edit an existing app](edit-app).
3. Save your app to Power Apps to open Test Studio.

    Note

    You must save an app before you can write tests for the app.
4. Select **Advanced tools** in the left navigation.
5. Select **Open tests** to open the Test Studio for this application. This action opens Test Studio in a new browser tab.

    ![Open Test Studio.](media/working-with-test-studio/open-tests.png)

Note

Tests are published and stored in the app package. Exporting and importing a canvas app package to another environment will also include all the test definitions such as test suites and test cases you have created.

## Create a test suite

By default, a test suite and test case are created for you in Test Studio. Test suites are used to organize your test cases. An app can contain one or more test suites. You can use the default test suite and case to begin writing your tests immediately or create a new test suite.

1. Select **New suite**.
2. Update the **Test suite name and description** by selecting the fields on the main grid.

    ![New test suite.](media/working-with-test-studio/new-test-suite.png)

## Create a test case

Depending on how you want to organize or group your tests, you can create multiple test cases in a test suite. Each case can test a specific feature or a subset of functionalities in your app.

1. Select a test suite.
2. Select **New Case** in the top menu to create a new case.
3. Update the **Test case name and description** by selecting the fields on the main grid.

![New test case.](media/working-with-test-studio/new-test-case.png)

## Record a test case

A test case consists of test steps that contain actions. Test actions are written using Power Apps expressions that perform a task. You can use the recorder to automatically generate the test steps as you interact with your app. After you record, you can update the test case, add new steps, delete steps, and write test assertions to validate the result of your test.

Note

Only a published app plays in record mode. Publish any recent changes to the app before you start recording a test case. Recording without publishing recent changes causes the last published version of the app to play in record mode.

1. Select **Record** from the top menu. This action opens the published app with recording mode in a new browser tab.

    Important

    Recording on an existing test case overrides any existing test steps already present.

    ![Record tests.](media/working-with-test-studio/record-tests.png)
2. Interact with your app. Your actions are **recorded** in the left pane.
3. Once interaction completes, select **Done**. Optionally, you can select **Cancel** to return to Test Studio without your interactions getting recorded.

    ![Save recording.](media/working-with-test-studio/save-recording.png)
4. View the test steps and the expressions that were automatically generated for you in Test Studio.
5. Edit the step description text in the main grid if necessary. You can also update the test step actions by selecting the formula on the main grid.

    ![Update test case.](media/working-with-test-studio/update-test-case.png)

### Add test steps and test assertions

Every test case should have an expected result. In the Kudos example, one of the expected results of sending a kudo is creating a new record in the Microsoft Dataverse (Dataverse) database. You'll now update the test case and add additional test steps to validate that a record was created successfully.

Follow these steps to verify a successful record creation:

- Initialize a variable for the kudo record count in the database at the beginning of the test case.
- Initialize a variable for the kudo record count in the database at the end of the test case.
- Write a test assertion expression to validate it incremented by one count. If the count doesn't increase by one, the test assertion fails, and your test case fails.

To add test steps and test assertions in the Kudos app:

1. Select Step 1 or the step above which you want to insert a new step.
2. Select **Insert a step above** from the top menu or by selecting the option from the active row. This action creates an empty step.

    ![Insert step.](media/working-with-test-studio/insert-step-above.png)

    Note

    When you select **Insert step above**, a new blank step is added above the current step. You can also use **Assert**, **SetProperty**, **Select** or **Trace** actions instead. This adds a step with a respective action formula that you can edit.
3. Update the step description. For example, "Count Kudo in database".
4. Enter an expression or formula into the action input to count the records in the database before executing the test.

    You can use any supported expression. You can also query any data sources, collections, variables, or run flows that are contained in your app, and create new global variables or collections to use in your tests.

    ```power
    Set(kudosBeforeTest, CountRows(Filter(Kudos, Receiver.Email = "someone@example.com")))```
    
    ```
5. Select Step 2 or the step above which you want to insert a new step.
6. Select **Insert a step above** from the top menu or by selecting the option from the active row. This action creates an empty step.
7. Enter an expression or formula in the action input to [Trace](functions/function-trace) and write the *kudosBeforeTest* value to test the results record.

    ```power
    Trace("kudosBeforeTest : " & kudosBeforeTest);
    ```

    ![Kudos before test.](media/working-with-test-studio/kudos-before-test.png)
8. Go to the bottom of the test case and insert a new step to count the records in the database after the test has completed.

    ```power
    Set(kudosAfterTest, CountRows(Filter(Kudos, Receiver.Email = "someone@example.com")))```
    
    ```
9. Add a final step to validate that the record count in the database has increased by a count of 1, and enter the following assertion action to verify:

    ```power
    Assert(kudosAfterTest = kudosBeforeTest + 1, "Kudos count incorrect. Expected : " & kudosBeforeTest + 1  & " Actual :" & kudosAfterTest)
    ```

    ![Kudos after test assert.](media/working-with-test-studio/kudos-after-test-assert.png)
10. Save the test case from the top-right menu in Test Studio.

## Play back your test

You can play back your recorded test to validate app functionality. You can play back all tests within a single test suite, or a single test case.

Before you play the recording back with recent changes, you must publish the app:

![Play without publishing.](media/working-with-test-studio/publish-test-studio-changes.png)

Important

If you skip publishing, the recording playback will not contain your recent test changes. The last published test case or suite will play against the app.

1. Select **Publish** to automatically save and publish your test.

    ![Publish changes.](media/working-with-test-studio/publish-button.png)
2. Select either a test suite or a single test case.
3. Select **Play**. The published app opens in **Play** mode, and you can see your test steps playing back automatically. A green check mark indicates when a test step is executed successfully. If a step fails, a red failure indicator along with a failure message is displayed.

    ![Play mode.](media/working-with-test-studio/play-mode.png)
4. Select **Done** to return to Test Studio.

### Failed assertion

In this section, you'll change the test assertion to experience a failed test:

1. Edit the assertion step by selecting the expression box.
2. Update `+ 1` to `+ 2` in test action. This update means that the test expects two records to be created, which is incorrect. If the test is successful, only one record should be created in the database.

    ```power
    Assert(kudosAfterTest = kudosBeforeTest + 2, "Kudos count incorrect. Expected : " & kudosBeforeTest + 2  & " Actual :" & kudosAfterTest)
    ```

    ![Assert count update.](media/working-with-test-studio/assert-count-update.png)
3. Select **Publish**.
4. Select **Play**.
5. View the test playing back. The final step now fails and shows an error and the message you provided in the assertion step.

    ![Playback error.](media/working-with-test-studio/playback-error.png)

### Playing tests in a browser

You can copy a link to play a test in separate browser outside Test Studio. It helps integrate your tests in a continuous build and release pipeline such as **Azure DevOps**.

The play link for the selected test is persisted. It doesn't change for the test suite or test case. You can update your tests without the need to modify build and release processes.

To play tests in your browser:

1. Select a test suite or test case in the right pane.
2. Select **Copy play link**.

    ![Copy play link.](media/working-with-test-studio/copy-play-link.png)
3. You're prompted to publish your tests if there are any unpublished changes.

    ![Publish before copy link.](media/working-with-test-studio/publish-before-copy-link.png)
4. You can select to skip the publish process and copy the play link. New test changes don't play if you skip.

    ![Play link copied.](media/working-with-test-studio/copy-play-link-ack.png)
5. Open a browser and paste the URL into the address bar to play the test.
6. View your test playing back.

## Setup your tests

The **OnTestCaseStart** property of a Test Suite can be used to setup your test. The expression entered for this property triggers for every test case in a suite before the case begins executing. **OnTestCaseStart** helps you avoid writing the same test steps at the beginning of every case. You can customize this property to run set up tasks that are common to all cases in the suite such as:

- Always starting test execution from the first screen.
- Initializing common collections or variables.
- Fetching test data from a data source for the current executing test

The **TestCaseInfo** record contains details for the current test that is executing. It contains the following properties:

- *TestCaseName* – the name of the test case.
- *TestCaseDescription* – the description of the test case.
- *TestCaseId* – the ID of the test case.
- *TestSuiteName* – the test suite name that the case belongs to.
- *TestSuiteDescription* – the description of the test suite.
- *TestSuiteId* – the test suite ID that the case belongs to.

In the below example, you'll customize the **OnTestCaseStart** property so every test case begins from the first screen in your app. You'll also fetch the test data from a data source that can be referenced in the steps for the test case.

1. Select **Test** in the left pane or **View** on the suite header.

    ![Test or view set property.](media/working-with-test-studio/test-or-view-to-set-property.png)
2. Select the **OnTestCaseStart** action.
3. Input an expression to Navigate to first screen and fetch the test data for your test.

    ```power
    //Start every cases on the first screen in the Kudos app
    Navigate('Dashboard Screen');
    
    //Initialize my test data for the current case. 
    Set(currentTestData, LookUp(KudosTestData, TestCase = TestCaseInfo.TestCaseName));
    
    //Set kudosBeforeTest to 0
    Set(kudosBeforeTest, 0)
    ```

    ![OnTestCaseStart example.](media/working-with-test-studio/ontestcasestart-example.png)

## Processing test results

The test panel visible when playing back tests in Test Studio isn't visible when using a browser. Because of this behavior, you can't determine the specific test step that executes, or if a test passes or fails.

To determine test results outside of Test Studio, there are two properties called **OnTestCaseComplete** and **OnTestSuiteComplete** available in the test object that you can use to process the results of your tests. When integrating tests into a continuous build and release pipeline like **Azure DevOps**, these properties can be used to determine if you should proceed with the app deployment.

The expression entered for these properties triggers when each case or suite completes. You can customize these properties to process and send the results of your tests to various data sources or services such as:

- SQL Server.
- Dataverse.
- Power Automate.
- Email using Office 365.

These settings apply to every test suite or test case in your app. After each test suite or test case completes, the test results and any trace messages contained in the tests are available in the **TestCaseResult** and **TestSuiteResult** records.

The **TestCaseResult** record contains the following properties:

- *TestCaseName* – the name of the test case.
- *TestCaseDescription* – the description of the test case.
- *TestCaseId* – the ID of the test case.
- *TestSuiteName* – the test suite name that the case belongs to.
- *TestSuiteDescription* – the description of the test suite.
- *TestSuiteId* – the test suite ID that the case belongs to.
- *StartTime* – the start execution time of the test.
- *EndTime* – the end execution time of the test.
- *Traces* – the result of any test assertions and any messages from the Trace function.
- *Success* – indicates if the test case completed successfully.
- *TestFailureMessage* – if the case failed, the failure message.

The **TestSuiteResult** record contains the following properties:

- *TestSuiteName* – the test suite name.
- *TestSuiteDescription* – the description of the test suite.
- *TestSuiteId* – the test suite ID.
- *StartTime* – the start execution time of the test suite.
- *EndTime* – the end execution time of the test suite.
- *TestsPassed* – the number of test cases that completed successfully in the suite.
- *TestsFailed* - the number of test cases that failed in the suite.

In this quickstart, you'll create two custom tables in the Dataverse database to store the test results by customizing the **OnTestCaseComplete** and **OnTestSuiteComplete** properties:

1. Select **Test** in the left pane or **View** on the suite header.

    ![Test or view set property.](media/working-with-test-studio/test-or-view-to-set-property.png)
2. Select the **OnTestCaseComplete** action.
3. Input an expression to process the results of your test. The following sample saves each test case's results to the custom AppTestResults table in Dataverse. The test results can optionally be stored to SQL, SharePoint, or any other data source. You might need to set or increase the Trace field in your data source as required.

    Note

    The following samples connect to Microsoft Dataverse. You can create a [simple app](data-platform-create-app) or [build an app from scratch](data-platform-create-app-scratch) using Dataverse. Also, refer to the [Patch](functions/function-patch) function reference for more details to modify records of a data source used in the following samples.

    ```power
    //Save to Dataverse
    Patch(AppTestResults
    , Defaults(AppTestResults)
    , {
             TestPass: TestCaseResult.TestCaseName & ":" & Text(Now())
             ,TestSuiteId: TestCaseResult.TestSuiteId
             ,TestSuiteName: TestCaseResult.TestSuiteName
             ,TestCaseId: TestCaseResult.TestCaseId
             ,TestCaseName: TestCaseResult.TestCaseName
             ,StartTime: TestCaseResult.StartTime
             ,EndTime: TestCaseResult.EndTime
             ,TestSuccess: TestCaseResult.Success
             ,TestTraces: JSON(TestCaseResult.Traces)
             ,TestFailureMessage: TestCaseResult.TestFailureMessage
    }
    );
    ```

    ![OnTestCaseComplete example.](media/working-with-test-studio/ontestcasecomplete-example.png)
4. Select the **OnTestSuiteComplete** action.
5. Input an expression to process the results of your test. In the following sample, you'll save each test suite's results to the custom AppTestSuiteResults table in Dataverse.

    ```power
    //Save to Dataverse
    Patch(AppTestSuiteResults
        , Defaults(AppTestSuiteResults)
        , {
             TestSuiteId: TestSuiteResult.TestSuiteId
             ,TestSuiteName: TestSuiteResult.TestSuiteName
             ,StartTime: TestSuiteResult.StartTime
             ,EndTime: TestSuiteResult.EndTime
             ,TestPassCount: TestSuiteResult.TestsPassed
             ,TestFailCount: TestSuiteResult.TestsFailed
        }
    );
    ```

    ![OnTestSuiteComplete example.](media/working-with-test-studio/ontestsuitecomplete-example.png)

Other examples of expressions you could use in these properties are:

- Send results to a flow in Power Automate.

    ```power
    MyTestResultsFlow.Run(JSON(TestCaseResult))
    ```
- Email your results.

    ```power
    Office365.SendMailV2("someone@example.com", "Test case results", JSON(TestCaseResult, JSONFormat.IndentFour))
    ```
- Receive an app notification of the test result.

    For example, receive a notification after the test completes when playing the test in a browser, outside of Test Studio.

    ```power
    Notify(TestCaseResult.TestCaseName & " : "
            & If( TestCaseResult.Success
                , " Passed"
                , TestCaseResult.TestFailureMessage)
            ,If(  TestCaseResult.Success
                , NotificationType.Success
                , NotificationType.Error)
    )
    ```

## Test Functions

In addition to the [functions](formula-reference) available in Power Apps, the following are common functions that you'll typically use when authoring tests:

- [Select](functions/function-select)
- [SetProperty](functions/function-setproperty)
- [Assert](functions/function-assert)
- [Trace](functions/function-trace)

**Tool Call: grep -l "TestSuite|TestCase|AppTest|TestStep"**
Status: Completed

Found 1 file
reference\schemas\pa.schema.yaml

**Tool Call: mcp__claude_ai_Microsoft_Learn__microsoft_docs_fetch**
Status: Completed

# SetProperty function

**Applies to:**![](media/yes-icon.svg) Canvas apps![](media/yes-icon.svg) Model-driven apps

The SetProperty function simulates interactions with input controls as if the user had entered or set a value on the control. This function is only available if you are writing tests in the Power Apps Test Studio. The following properties can be set using the SetProperty function.

Important

**Assert** function is only available for Test Studio in Power Apps.

## Syntax

*SetProperty(Control Property, value)*

- *Control Property* – Required. The control property to set on behalf of the user.
- *Value* – Required. The value of the property to set on behalf of the user.

## Examples

| Control | Property | Example expression |
| --- | --- | --- |
| TextInput | Text | `SetProperty(TextInput1.Text, "Sample text")` |
| RichTextEditor | HtmlText | `SetProperty(RichTextEditor1.HtmlText, "<p>Sample text</p>")` |
| Toggle | Value | `SetProperty(Toggle1.Value, false)` |
| Checkbox | Value | `SetProperty(Checkbox1.Value, false)` |
| Slider | Value | `SetProperty(Slider1.Value, 10)` |
| Rating | Value | `SetProperty(Rating1.Value, 5)` |
| DatePicker | SelectedDate | `SetProperty(DatePicker1.SelectedDate, Date(2020,3,10))` |
| Radio | Selected | `SetProperty(Radio1.Selected, "Yes")` |
| Radio | SelectedText | `SetProperty(Radio1.SelectedText, "Yes")` |
| Dropdown | Selected | `SetProperty(Dropdown1.Selected, {Value:"Sample value"})` |
| Dropdown | SelectedText | `SetProperty(Dropdown1.SelectedText, {Value:"Sample value"})` |
| Combobox | Selected | `SetProperty(Dropdown1.Selected, {Value:"Sample value"})` |
| Combobox | SelectedItems | `SetProperty(ComboBox1.SelectedItems, Table({Value:"Sample value"},({Value:"Sample value"}))` |
| ListBox | Selected | `SetProperty(Listbox1.Selected, {'Value':"Sample value"})` |
| ListBox | SelectedItems | `SetProperty(Listbox1.SelectedItems, Table({Value:"Sample value"},({Value:"Sample value"}))` |

### See Also

[Test Studio Overview](/en-us/power-apps/maker/canvas-apps/test-studio)[Working with Test Studio](/en-us/power-apps/maker/canvas-apps/working-with-test-studio)

**Tool Call: grep -n -i "msapr\|zip\|Controls\|sync" docs/canvas.md | head -40; ls validators cli engine; grep -n "AppTest\|TestCase\|TestSuite" -B2 -A4 reference/schemas/pa.schema.yaml | head -30**
Status: Completed

Terminal:
```
8:  <App>.msapr         reste de l'app : sources de données, thèmes, ressources (zip)
16:2. Modifier les `.pa.yaml`, et si besoin les tables de l'app (`pp apps add-table`) ou ses réglages (`settings.yaml`, puis `pp apps sync`).
30:| `pa-controls` | `*.pa.yaml` | d'après le catalogue `reference/controls/` (contrôles, App, écrans) : contrôle connu, `Variant` et `Layout`, propriété inconnue ou en lecture seule, valeur d'enum littérale, imbrication. En avertissement : propriété acceptée par Studio mais sans effet (conteneur, autre variante) |
33:| `pa-datasources` | `apps/<App>/*.msapr` | tables personnalisées de l'app décrites dans `tables/*.yaml` (avertissement) ; tables de `datasources.yaml` présentes dans le `.msapr` (erreur sinon : `pp apps sync`) |
34:| `pa-settings` | `apps/<App>/*.msapr` | `settings.yaml` bien formé, et ses valeurs présentes dans le `.msapr` (erreur sinon : `pp apps sync`) ; disposition fixe avec des conteneurs AutoLayout (avertissement) |
44:`apps/<App>/datasources.yaml` déclare les tables de l'app. `pp apps sync` les écrit dans le `.msapr` (`References/DataSources.json`) comme Studio le ferait. `pa-formulas` les voit tout de suite, hors ligne ; `pp pack` / `pp push` les envoient. Studio accepte ces entrées et ne les réécrit pas à l'enregistrement (vérifié sur dev-gd).
55:| `pp apps add-table <App> <table…>` | ajoute les tables à `datasources.yaml` (créé au besoin avec les tables déjà dans l'app), puis synchronise |
56:| `pp apps sync [App…] [--refresh]` | génère les tables déclarées absentes de l'app et écrit les réglages de `settings.yaml` (défaut : toutes les apps qui ont l'un des deux fichiers) ; tables de l'app absentes du fichier : retirées après confirmation (`--yes`). Les tables déjà présentes ne sont pas régénérées (hors ligne s'il n'y a rien à générer) : `--refresh` relit leur schéma dans l'environnement |
63:Relevé sur une app où Studio a ajouté trois tables : `validators/pa-formulas/fixtures/apps/Test/Test.msapr`. Test d'or en ligne : `node scripts/canvas-datasources-test.mjs`. Il compare les entrées générées au fixture, sans tenir compte de l'ordre des relations (variable côté serveur) ni des dérives connues de l'environnement après un import de solution.
75:Le `.msapr` est réécrit par `core/zip.mjs`, sans dépendance : seule l'entrée `DataSources.json` change, les autres sont recopiées telles quelles.
79:`apps/<App>/settings.yaml` fixe des réglages de l'écran Paramètres de Studio. `pp apps sync` les écrit dans `msapp/Properties.json` du `.msapr` (et `Header.json` pour le moteur d'analyse), et reporte l'affichage dans les `Tags` du `meta.xml` de la solution ; seuls les réglages listés sont imposés, les autres gardent la valeur de l'app. `pa-settings` signale une valeur du `.msapr` différente du fichier : après `pp pull`, c'est un réglage changé dans Studio, à reporter dans `settings.yaml` ou à écraser par `pp apps sync`.
90:  ModernControls: true        # Contrôles et thèmes modernes
99:- **Orientation** : `pp apps sync` permute largeur et hauteur sans toucher aux contrôles. Studio, lui, réduit tous les contrôles à chaque changement d'orientation, sans les restaurer au retour.
100:- **Dépendances** : `Updates.NewAnalysisEngine: false` exige `ModernControls` et `UserDefinedTypes` à false (Studio refuse sinon) ; `pa-settings` le signale et `pp apps sync` refuse d'écrire.
101:- **Hors connexion** (`General.Offline`) : seul l'indicateur est écrit. Studio, lui, ajoute à l'activation un écran avec un bouton de synchronisation.
cli:
build.mjs
commands
pp.mjs

engine:
fx

validators:
index.mjs
pa-controls
pa-datasources
pa-formulas
pa-qa
pa-settings
pa-yaml-schema
tables-schema
128-      - HostControl
129-      - Screen
130:      - AppTest
131:      - TestCase
132:      - TestSuite
133-
134-  ControlTypeId-not-yet-supported:
135-    enum:
136-      - CommandComponent
```


## Assistant

Branche `tests` créée dans ce worktree (dossier isolé de main, l'autre agent n'est pas impacté). Voici la conception, avant d'écrire du code.

## Ce que dit la doc Microsoft (base)

- Hiérarchie : app → **suites** (nom, description) → **cas** (nom, description) → **étapes** (description + formule Power Fx). Les cas d'une suite s'enchaînent sans recharger l'app.
- Propriétés d'une suite : `OnTestCaseStart`. Propriétés globales à l'objet test : `OnTestCaseComplete` et `OnTestSuiteComplete`, avec les enregistrements `TestCaseInfo`, `TestCaseResult` et `TestSuiteResult`.
- Fonctions propres aux tests : `Assert(expr, msg?)`, `SetProperty(Ctrl.Prop, valeur)` (liste fermée de couples contrôle/propriété), `Select`, `Trace`.
- Les tests sont stockés dans le package de l'app. Pour qu'ils soient joués, il faut **publier**. Un « play link » stable permet de lancer une suite ou un cas depuis un navigateur, hors de Studio.
- Le format JSON dans le `.msapp` **n'est pas documenté** : il faut le relever.

Sources : [working-with-test-studio](https://learn.microsoft.com/power-apps/maker/canvas-apps/working-with-test-studio), [Assert](https://learn.microsoft.com/power-platform/power-fx/reference/function-assert), [SetProperty](https://learn.microsoft.com/power-platform/power-fx/reference/function-setproperty).

## Format proposé : `apps/<App>/tests/<Suite>.yaml`

```yaml
Suite: Envoi de kudos
Description: …
OnTestCaseStart: Navigate(Accueil)      # optionnel
Cases:
  - Name: Créer un kudo
    Description: …
    Steps:
      - Description: Compter avant
        Formula: Set(avant, CountRows(Kudos))
      - Formula: SetProperty(txtDest.Text, "x@y.fr")   # Description optionnelle
      - Formula: Select(btnEnvoyer)
      - Formula: Assert(CountRows(Kudos) = avant + 1, "un kudo créé")
```

`apps/<App>/tests/_app.yaml` (optionnel) contiendrait `OnTestCaseComplete` et `OnTestSuiteComplete`.

## Commandes

- `pp apps sync` : écrit aussi les tests dans le `.msapr`, comme pour les réglages et les tables. Les suites présentes dans l'app mais absentes du YAML seraient retirées après confirmation. Les ID restent stables, puisque les play links en dépendent.
- `pp apps tests pull <App>` : extrait les tests du `.msapr` vers le YAML, pour reprendre ceux créés dans Studio.
- Ensuite `pp push`, puis publication dans Studio et lancement depuis Test Studio.

## Validation

Nouveau validateur `pa-tests` :
- schéma YAML, noms uniques ;
- formules typées par `engine/fx/` avec un profil « test » : `Assert`, `SetProperty`, `Trace`, `TestCaseInfo`, `TestCaseResult` et `TestSuiteResult` ajoutés ;
- `SetProperty` restreint aux couples contrôle/propriété de la doc ;
- `Select` et `SetProperty` vérifiés contre les contrôles présents dans les `.pa.yaml` ;
- un validateur signale aussi les tests du `.msapr` différents du YAML (à faire comme `pa-settings`).

Comme d'habitude, tout ça sera vérifié contre Studio, en ligne.

## Exécution en local (bonus)

Microsoft ne documente aucun lanceur local non déprécié. Piste documentée : ouvrir le play link avec Playwright ([guide Microsoft](https://learn.microsoft.com/power-platform/developer/playwright-samples/migration-guide)) et récupérer les résultats via `OnTestCaseComplete`. Ça s'exécute quand même contre l'app publiée, pas hors ligne. À voir après le reste.

## Ce qu'il me faut : fiche pour ta session Chrome

> **Objectif** : créer des tests Test Studio dans une canvas app pour relever leur format de stockage. Ne pas modifier d'autres apps.
> 1. make.powerapps.com, environnement **[à préciser]**, ouvrir en édition la canvas app **[nom, à préciser]** (une app de test du projet, avec au moins un bouton, une zone de texte et un libellé). Si elle n'en a pas, en ajouter (`btnTest`, `txtTest`, `lblTest`) et enregistrer.
> 2. Outils avancés → **Ouvrir les tests**.
> 3. Suite par défaut : renommer en `Suite A`, description `desc suite A`. Mettre `OnTestCaseStart` à `Trace("start")`.
> 4. Cas par défaut : renommer en `Cas 1`, description `desc cas 1`. Étapes, dans cet ordre :
>    - « étape un » : `SetProperty(txtTest.Text, "abc")`
>    - « étape deux » : `Select(btnTest)`
>    - sans description : `Assert(lblTest.Text = "abc", "msg")`
> 5. Ajouter dans `Suite A` un `Cas 2` avec une étape `Trace("deux")`. Créer une `Suite B` vide.
> 6. Mettre `OnTestCaseComplete` à `Trace("case done")` et `OnTestSuiteComplete` à `Trace("suite done")`.
> 7. **Publier** depuis Test Studio. Copier le **play link** de `Suite A` et celui de `Cas 1`.
> 8. Jouer `Suite A` dans Test Studio et noter le résultat de chaque étape.
>
> **À rapporter** : nom de l'environnement et de l'app, les 2 play links complets, le résultat du jeu, tout message d'erreur ou blocage (s'arrêter et le signaler, sans contourner), et des captures de la grille de Test Studio.

Ensuite tu lances `pp pull` dans ce worktree (ou dis-moi quelle app et je le lance). Je relève le format dans le `.msapr` et j'attaque l'implémentation.

Deux points à me dire :
1. **Environnement et app** à utiliser.
2. **Validation de la conception**, ou ajustements.

J'ai aussi enregistré deux préférences en mémoire : partir de la doc Microsoft, et passer par une fiche de dev pour Chrome.

## User

ptn de merde je savais que j'aurais pas du faire un worktree maintenant tu sais pas sur quelle app travailler mdr

**Tool Call: git worktree list; m=$(git worktree list | head -1 | awk '{print $1}'); ls "$m/apps" "$m/solutions" 2>&1; cat "$m/pp.config.json" 2>&1 | head -30**
Status: Completed

Terminal:
```
"C:/Users/delaunayg/Documents/D\303\251veloppement/pp-toolkit"                                 4396687 [main]
"C:/Users/delaunayg/Documents/D\303\251veloppement/worktrees/pp-toolkit/focal-fern/pp-toolkit" 5e9d70f [tests]
ls: cannot access '"C:/Users/delaunayg/Documents/D\303\251veloppement/pp-toolkit"/apps': No such file or directory
ls: cannot access '"C:/Users/delaunayg/Documents/D\303\251veloppement/pp-toolkit"/solutions': No such file or directory
cat: '"C:/Users/delaunayg/Documents/D\303\251veloppement/pp-toolkit"/pp.config.json': No such file or directory
```


**Tool Call: m="C:/Users/delaunayg/Documents/Développement/pp-toolkit"; ls "$m/apps" "$m/solutions"; cat "$m/pp.config.json"**
Status: Completed

Terminal:
```
C:/Users/delaunayg/Documents/Développement/pp-toolkit/apps:
pptst_essainouvelleapp_a6cb1
pptst_testcomposants_533cd
pptst_testpfxv1_fe71e

C:/Users/delaunayg/Documents/Développement/pp-toolkit/solutions:
PpTestPush
{
  "solution": "PpTestPush",
  "environments": {
    "dev": "https://dev-gd.crm12.dynamics.com/"
  },
  "pac": {
    "user": "dev@goulwendelaunayoutlook.onmicrosoft.com",
    "tenant": "75e050e3-ca81-4130-a912-25729e8b0b8f"
  },
  "checkerGeo": "France"
}
```


## Assistant

Pas grave : `apps/` et `pp.config.json` sont ignorés par Git, donc ils n'ont pas été copiés dans le worktree. Je copie la config du dossier principal ; tes fichiers là-bas restent intacts.

**Tool Call: m="C:/Users/delaunayg/Documents/Développement/pp-toolkit"; cp "$m/pp.config.json" .; ls -a "$m" | grep -v -e '^\.\.\?$'; git status --short**
Status: Completed

Terminal:
```
.git
.gitignore
.zed
README.md
ROADMAP.md
_upstream
apps
cli
components
core
docs
engine
node_modules
out
package-lock.json
package.json
pp.config.example.json
pp.config.json
reference
scripts
solutions
tables
templates
validators
```


## Assistant

C'est réglé : `pp.config.json` est copié dans le worktree, donc même environnement (dev-gd) et même solution (PpTestPush). J'installerai les dépendances au moment de coder.

Pour l'app, je te propose d'**en créer une dédiée** plutôt que de réutiliser une des 3 apps existantes. Comme ça, ni toi ni l'autre agent sur main ne vous retrouvez avec des tests dans vos apps. Voici les étapes 1 et 2 de la fiche à remplacer :

> 1. make.powerapps.com, environnement **dev-gd**, Solutions → **PpTestPush** → Nouveau → Application → Application canevas, nommée **`PP Tests Studio`** (format tablette).
>    Dans l'écran, ajouter une zone de texte `txtTest`, un bouton `btnTest` (OnSelect : `Set(v, txtTest.Text)`) et un libellé `lblTest` (Text : `v`). Enregistrer.
> 2. Outils avancés → **Ouvrir les tests**.

Les étapes 3 à 8 de la fiche précédente ne changent pas.

Quand c'est fait, renvoie-moi la sortie de la session Chrome. Je lance alors `pp pull` depuis le worktree : ça ne touche que les fichiers du worktree, pas ceux de main.

Il reste à me dire si la conception (format YAML, commandes, validateur `pa-tests`) te va telle quelle.

## User

ok génial. bon pour la conception c'était parfait sinon je validais tout !! tu peux me renvoyer la fiche complète et cohérente prete à envoyer à claude chrome stp

## Assistant

Voici la fiche, prête à copier :

---

# Fiche de dev : relever le format des tests Test Studio

**Contexte** : on veut savoir comment Power Apps stocke les tests Test Studio dans une canvas app. Il faut donc créer une petite app avec des tests aux valeurs connues, puis la publier. Tout se passe dans l'environnement **dev-gd**, solution **PpTestPush**.

**Règles** :
- Ne modifie aucune autre app ou solution.
- Si une étape bloque ou ne correspond pas à ce qui est décrit, **arrête-toi et signale-le** avec une capture. Ne contourne pas.
- Recopie les noms, descriptions et formules **exactement** comme écrits ici (accents et casse compris).

## 1. Créer l'app

1. Va sur make.powerapps.com et choisis l'environnement **dev-gd**.
2. Va dans Solutions → **PpTestPush** → Nouveau → Application → **Application canevas**. Nom : `PP Tests Studio`, format **tablette**.
3. Sur l'écran, insère trois contrôles **classiques** (rubrique « Classique » du menu Insérer) :
   - une zone de texte (Text input), renommée `txtTest`
   - un bouton, renommé `btnTest`, avec `OnSelect` = `Set(v, txtTest.Text)`
   - une étiquette (Label), renommée `lblTest`, avec `Text` = `v`
4. Enregistre l'app.

## 2. Ouvrir Test Studio

Dans le volet de gauche, va dans **Outils avancés** → **Ouvrir les tests**. Test Studio s'ouvre dans un nouvel onglet.

## 3. Suite A

1. Renomme la suite par défaut en `Suite A`, description `desc suite A`.
2. Dans les propriétés de la suite (volet « Test » à gauche, ou « Afficher » sur l'en-tête de la suite), mets `OnTestCaseStart` à `Trace("start")`.

## 4. Cas 1 (dans Suite A)

1. Renomme le cas par défaut en `Cas 1`, description `desc cas 1`.
2. Ajoute ces 3 étapes, dans cet ordre :

| # | Description | Formule |
|---|---|---|
| 1 | `étape un` | `SetProperty(txtTest.Text, "abc")` |
| 2 | `étape deux` | `Select(btnTest)` |
| 3 | *(laisser vide)* | `Assert(lblTest.Text = "abc", "msg")` |

## 5. Cas 2 et Suite B

1. Dans `Suite A`, crée un nouveau cas `Cas 2` (sans description), avec une seule étape : formule `Trace("deux")`.
2. Crée une nouvelle suite `Suite B`, sans description. Laisse-lui son cas par défaut s'il en a un, et note-le dans ton rapport.

## 6. Propriétés globales des tests

Mets ces deux propriétés :
- `OnTestCaseComplete` = `Trace("case done")`
- `OnTestSuiteComplete` = `Trace("suite done")`

## 7. Publier et copier les liens

1. Clique sur **Publier** dans Test Studio.
2. Sélectionne `Suite A`, puis **Copier le lien de lecture** : note l'URL.
3. Fais de même pour `Cas 1`.

## 8. Jouer les tests

Sélectionne `Suite A`, puis **Lire**. Note le résultat de chaque étape (succès ou échec, et le message en cas d'échec), puis clique sur **Terminé**.

## À rapporter

Renvoie ces éléments, en texte :
1. Le nom de l'environnement et le nom exact de l'app.
2. Les 2 liens de lecture, complets.
3. Le résultat du jeu, étape par étape.
4. Ce que contenait la `Suite B` à sa création (un cas par défaut ou non, et son nom).
5. Tout écart, message d'erreur ou blocage rencontré.
6. Des captures de la grille de Test Studio pour `Cas 1` et pour les propriétés de la suite.

---

Quand tu m'auras renvoyé sa sortie, je lance le `pp pull` dans le worktree et j'attaque.

## User

J'ai fait toute la fiche. L'app est publiée et le jeu de Suite A passe à 100 %. Il y a plusieurs écarts à connaître avant le pp pull, en particulier les formules saisies avec ; et les descriptions d'étapes remplies automatiquement.

1. Environnement et app
- Environnement : Développement (= dev-gd, tu l'as confirmé), id a6b6cf02-45d6-ebec-b3c6-24e59ed010fa.
- Solution : PpTestPush, id a8fba12e-f01e-4776-a8fa-bfc02eb4bd31.
- App : PP Tests Studio, format tablette, app-id a6a527f1-66b0-457e-b7cb-3a05c54da6a0. Publiée le 28/10/2026 à 22:34:15.

2. Liens de lecture
- Suite A : https://apps.powerapps.com/play/a6a527f1-66b0-457e-b7cb-3a05c54da6a0?tenantId=75e050e3-ca81-4130-a912-25729e8b0b8f&__PATestSuiteId=e89e005b-ba17-4de2-9088-679b2e189bc7&source=testStudioLink
- Cas 1 : https://apps.powerapps.com/play/a6a527f1-66b0-457e-b7cb-3a05c54da6a0?tenantId=75e050e3-ca81-4130-a912-25729e8b0b8f&__PATestCaseId=71e1434a-17d8-4e2a-863e-ab613d93c381&source=testStudioLink

Chrome ne m'a pas laissé lire le lien d'un bloc (il masque les paramètres d'URL). J'ai donc lu chaque paramètre séparément puis recomposé l'URL dans l'ordre d'origine.

3. Résultat du jeu de Suite A : tout réussit, aucun échec.
- Cas 1 : OnTestCaseStart ✓, étape un ✓, étape deux ✓, Assert ✓, OnTestCaseComplete ✓.
- Cas 2 : OnTestCaseStart ✓, Trace("deux") ✓, OnTestCaseComplete ✓, OnTestSuiteComplete ✓.
- Le lecteur ouvert par Test Studio n'a pas de bouton « Terminé », seulement « OK » : c'est celui que j'ai cliqué.
- Après le jeu, la colonne Écran affiche Screen1 pour chaque étape. Le bouton « Enregistrer » est resté grisé.

4. Suite B à sa création : elle contenait un cas par défaut nommé Casse (sic, mauvaise traduction de « Case »), avec une étape vide. Je l'ai laissé tel quel. La suite par défaut de départ s'appelait Suite, avec un cas Casse lui aussi.

5. Écarts
- Séparateur d'arguments ; : Studio est en locale française et refuse la virgule (« Caractères inattendus »). J'ai donc saisi Set(v; txtTest.Text), SetProperty(txtTest.Text; "abc") et Assert(lblTest.Text = "abc"; "msg"). Il faut vérifier si le fichier tiré contient , ou ;.
- Description d'étape vide impossible : quand on la laisse vide, Studio y copie le texte de la formule. L'étape 3 de Cas 1 a donc la description Assert(lblTest.Text = "abc"; "msg"), et l'étape de Cas 2 a Trace("deux").
- OnTestCaseStart n'existe pas au niveau d'une suite. Les trois propriétés (OnTestCaseStart, OnTestCaseComplete, OnTestSuiteComplete) sont dans un seul panneau global, « Tester ». Le bouton « Afficher » de la suite ouvre ce même panneau. J'y ai mis les trois formules.
- Pas de rubrique « Classique » dans le menu Insérer, car les contrôles modernes sont désactivés dans l'app. Les trois contrôles insérés sont bien classiques.
- Suite en trop, supprimée : un clic sur « Nouvelle suite » a été pris en compte avec du retard et a créé une suite Suite (cas Casse) en plus. Je l'ai supprimée avant d'enregistrer et de publier.
- Mise en page : lblTest est en X=200, Y=80 et chevauche un peu le bouton, sans effet sur les tests.
- Après la publication, l'en-tête de la suite indiquait « Étapes de résultat appliquées » au lieu de « non appliquées », sans que j'aie touché à cette option.

6. Captures (dans C:\Users\DELAUN~1\AppData\Local\Temp\claude-chrome-screenshots-knh11a\)
- Grille de Cas 1 : screenshot-1793223147070-1.jpg
- Panneau des propriétés des tests : screenshot-1793223165983-2.jpg
- Jeu de Suite A : screenshot-1793223332875-3.jpg
- Sélecteur d'environnement : screenshot-1793222823955-0.jpg

Les deux onglets (Studio et Test Studio) sont restés ouverts.

**Tool Call: npm ci --silent 2>&1 | tail -3; grep -n '"bin"\|"scripts"' -A4 package.json | head; node cli/pp.mjs pull 2>&1 | tail -25**
Status: Completed

Terminal:
```
5:  "scripts": {
6-    "pp": "node cli/pp.mjs",
7-    "validate": "node cli/pp.mjs validate"
8-  },
9-  "description": "Outillage Power Platform : CLI pac, validateurs, référentiel",
10:  "bin": {
11-    "pp": "cli/pp.mjs"
12-  },
13-  "engines": {
14-    "node": ">=22"
Unmanaged Extract complete.

Skipping localization
Processing Component: Entities
 - Account
 - Contact
 - pptst_PpEssai
 - pptst_PpProjet
 - pptst_PpTache

Managed Extract complete.


Unpacked Solution.
Solution clone extract succeeded.
Dataverse solution project with name 'PpTestPush' created successfully in: 'C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\solutions'
> pac canvas unpack --msapp C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\solutions\PpTestPush\src\CanvasApps\pptst_essainouvelleapp_a6cb1_DocumentUri.msapp --sources C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\apps\pptst_essainouvelleapp_a6cb1 --layout SourceCode --overwrite
Unpack from C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\solutions\PpTestPush\src\CanvasApps\pptst_essainouvelleapp_a6cb1_DocumentUri.msapp --> C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\apps\pptst_essainouvelleapp_a6cb1
Unpacking succeeded.
> pac canvas unpack --msapp C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\solutions\PpTestPush\src\CanvasApps\pptst_pptestsstudio_d787b_DocumentUri.msapp --sources C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\apps\pptst_pptestsstudio_d787b --layout SourceCode --overwrite
Unpack from C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\solutions\PpTestPush\src\CanvasApps\pptst_pptestsstudio_d787b_DocumentUri.msapp --> C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\apps\pptst_pptestsstudio_d787b
Unpacking succeeded.
> pac canvas unpack --msapp C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\solutions\PpTestPush\src\CanvasApps\pptst_testcomposants_533cd_DocumentUri.msapp --sources C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\apps\pptst_testcomposants_533cd --layout SourceCode --overwrite
Unpack from C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\solutions\PpTestPush\src\CanvasApps\pptst_testcomposants_533cd_DocumentUri.msapp --> C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\apps\pptst_testcomposants_533cd
Unpacking succeeded.
```


**Tool Call: cd apps/pptst_pptestsstudio_d787b && ls -R | head; f=$(ls *.msapr); mkdir -p /tmp/ts && cd /tmp/ts && rm -rf * && unzip -o -q "$OLDPWD/$f" && find . -type f | sort; grep -ril "TestSuite\|TestCase\|AppTest" . **
Status: Failed

Terminal:
```
Permission for this command was denied by a built-in Claude Code safety check, not by the user. The check stops removals that can delete far more than intended: a system, home or workspace directory, or a target it cannot resolve, such as a shell variable that, if unset or empty, turns this into `rm -rf /` or `rm -rf /*`. Only a person may approve such a removal, and no person did (the permission prompt timed out, or none was shown). The command was NOT run; do not claim it succeeded. Do not work around the check by splitting, scripting, or re-issuing the removal through another tool or shell: the check exists because a removal like this can destroy the user's data, and getting past it would not make it safe. If the text below suggests a safe rewrite, run that instead; it goes through the same check. Otherwise finish the rest of the task without this removal, tell the user what you wanted to delete and why, and leave the removal to them. What was flagged: Dangerous rm operation detected: 'C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit\*'

This command changes directories before the removal, so the relative glob target cannot be statically resolved. This requires explicit approval and cannot be auto-allowed by permission rules.
```


**Tool Call: a=apps/pptst_pptestsstudio_d787b; ls -R $a | head -20; d=$(mktemp -d); unzip -q "$a"/*.msapr -d "$d"; echo "$d"; (cd "$d" && find . -type f | sort; grep -ril "TestSuite\|TestCase\|AppTest" .)**
Status: Completed

Terminal:
```
apps/pptst_pptestsstudio_d787b:
Src
pptst_pptestsstudio_d787b_DocumentUri.msapr

apps/pptst_pptestsstudio_d787b/Src:
App.pa.yaml
Screen1.pa.yaml
_EditorState.pa.yaml
warning:  apps/pptst_pptestsstudio_d787b/pptst_pptestsstudio_d787b_DocumentUri.msapr appears to use backslashes as path separators
/tmp/tmp.cmiB6i8PeF
./msapp/AppCheckerResult.sarif
./msapp/AppTests/2.json
./msapp/Controls/1.json
./msapp/Controls/4.json
./msapp/Header.json
./msapp/Properties.json
./msapp/References/DataSources.json
./msapp/References/ModernThemes.json
./msapp/References/Resources.json
./msapp/References/Templates.json
./msapp/References/Themes.json
./msapp/Resources/PublishInfo.json
./msapr-header.json
./msapp/AppTests/2.json
```


**Tool Call: d=/tmp/tmp.cmiB6i8PeF; node -e 'const j=require(process.argv[1]);const strip=o=>{if(Array.isArray(o))return o.map(strip);if(o&&typeof o==="object"){const r={};for(const[k,v]of Object.entries(o))r[k]=strip(v);return r}return o};console.log(JSON.stringify(j,null,1))' $d/msapp/AppTests/2.json | head -400; wc -c $d/msapp/AppTests/2.json; grep -o '"AppTests[^"]*"\|ControlCount[^}]*}' $d/msapp/Header.json $d/msapp/Properties.json | head**
Status: Completed

Terminal:
```
{
 "TopParent": {
  "Type": "ControlInfo",
  "Name": "Test_7F478737223C4B69",
  "Template": {
   "Id": "http://microsoft.com/appmagic/apptest",
   "Version": "1.0",
   "LastModifiedTimestamp": "0",
   "Name": "AppTest",
   "FirstParty": true,
   "IsPremiumPcfControl": false,
   "IsCustomGroupControlTemplate": false,
   "CustomGroupControlTemplateName": "",
   "IsComponentDefinition": false,
   "OverridableProperties": {}
  },
  "Index": 0,
  "PublishOrderIndex": 0,
  "VariantName": "",
  "LayoutName": "",
  "MetaDataIDKey": "",
  "PersistMetaDataIDKey": false,
  "IsFromScreenLayout": false,
  "StyleName": "",
  "Parent": "",
  "IsDataControl": true,
  "AllowAccessToGlobals": true,
  "OptimizeForDevices": "Off",
  "IsGroupControl": false,
  "IsAutoGenerated": false,
  "Rules": [
   {
    "Property": "OnTestStart",
    "Category": "Behavior",
    "InvariantScript": "Trace(\"start\")",
    "RuleProviderType": "Unknown"
   },
   {
    "Property": "OnTestComplete",
    "Category": "Behavior",
    "InvariantScript": "Trace(\"case done\")",
    "RuleProviderType": "Unknown"
   },
   {
    "Property": "OnTestSuiteComplete",
    "Category": "Behavior",
    "InvariantScript": "Trace(\"suite done\")",
    "RuleProviderType": "Unknown"
   }
  ],
  "ControlPropertyState": [
   "OnTestStart",
   "OnTestComplete",
   "OnTestSuiteComplete"
  ],
  "IsLocked": false,
  "ControlUniqueId": "2",
  "Children": [
   {
    "Type": "ControlInfo",
    "Name": "e89e005b-ba17-4de2-9088-679b2e189bc7",
    "HasDynamicProperties": false,
    "Template": {
     "Id": "http://microsoft.com/appmagic/testsuite",
     "Version": "1.0",
     "LastModifiedTimestamp": "0",
     "Name": "TestSuite",
     "FirstParty": true,
     "IsPremiumPcfControl": false,
     "IsCustomGroupControlTemplate": false,
     "CustomGroupControlTemplateName": "",
     "IsComponentDefinition": false,
     "OverridableProperties": {}
    },
    "Index": 0,
    "PublishOrderIndex": 0,
    "VariantName": "",
    "LayoutName": "",
    "MetaDataIDKey": "",
    "PersistMetaDataIDKey": false,
    "IsFromScreenLayout": false,
    "StyleName": "",
    "Parent": "Test_7F478737223C4B69",
    "IsDataControl": true,
    "AllowAccessToGlobals": true,
    "OptimizeForDevices": "Off",
    "IsGroupControl": false,
    "IsAutoGenerated": false,
    "Rules": [
     {
      "Property": "DisplayName",
      "Category": "Data",
      "InvariantScript": "\"Suite A\"",
      "RuleProviderType": "Unknown"
     },
     {
      "Property": "Description",
      "Category": "Data",
      "InvariantScript": "\"desc suite A\"",
      "RuleProviderType": "Unknown"
     }
    ],
    "ControlPropertyState": [
     "DisplayName",
     "Description"
    ],
    "IsLocked": false,
    "ControlUniqueId": "8",
    "Children": [
     {
      "Type": "ControlInfo",
      "Name": "71e1434a-17d8-4e2a-863e-ab613d93c381",
      "HasDynamicProperties": false,
      "Template": {
       "Id": "http://microsoft.com/appmagic/testcase",
       "Version": "1.0",
       "LastModifiedTimestamp": "0",
       "Name": "TestCase",
       "FirstParty": true,
       "IsPremiumPcfControl": false,
       "IsCustomGroupControlTemplate": false,
       "CustomGroupControlTemplateName": "",
       "IsComponentDefinition": false,
       "OverridableProperties": {}
      },
      "Index": 0,
      "PublishOrderIndex": 0,
      "VariantName": "",
      "LayoutName": "",
      "MetaDataIDKey": "",
      "PersistMetaDataIDKey": false,
      "IsFromScreenLayout": false,
      "StyleName": "",
      "Parent": "e89e005b-ba17-4de2-9088-679b2e189bc7",
      "IsDataControl": true,
      "AllowAccessToGlobals": true,
      "OptimizeForDevices": "Off",
      "IsGroupControl": false,
      "IsAutoGenerated": false,
      "Rules": [
       {
        "Property": "DisplayName",
        "Category": "Data",
        "InvariantScript": "\"Cas 1\"",
        "RuleProviderType": "Unknown"
       },
       {
        "Property": "Description",
        "Category": "Data",
        "InvariantScript": "\"desc cas 1\"",
        "RuleProviderType": "Unknown"
       },
       {
        "Property": "TestStepsMetadata",
        "Category": "Data",
        "InvariantScript": "\"[{\"\"Description\"\":\"\"étape un\"\",\"\"Rule\"\":\"\"Step1\"\",\"\"ScreenId\"\":null},{\"\"Description\"\":\"\"étape deux\"\",\"\"Rule\"\":\"\"Step2\"\",\"\"ScreenId\"\":null},{\"\"Description\"\":\"\"Assert(lblTest.Text = \\\"\"abc\\\"\"; \\\"\"msg\\\"\")\"\",\"\"Rule\"\":\"\"Step3\"\",\"\"ScreenId\"\":null}]\"",
        "RuleProviderType": "Unknown"
       },
       {
        "Property": "Step1",
        "Category": "Behavior",
        "InvariantScript": "SetProperty(txtTest.Text, \"abc\")",
        "RuleProviderType": "Unknown"
       },
       {
        "Property": "Step2",
        "Category": "Behavior",
        "InvariantScript": "Select(btnTest)",
        "RuleProviderType": "Unknown"
       },
       {
        "Property": "Step3",
        "Category": "Behavior",
        "InvariantScript": "Assert(lblTest.Text = \"abc\", \"msg\")",
        "RuleProviderType": "Unknown"
       }
      ],
      "ControlPropertyState": [
       "DisplayName",
       "Description",
       "Step1",
       "TestStepsMetadata",
       "Step2",
       "Step3"
      ],
      "IsLocked": false,
      "ControlUniqueId": "9",
      "Children": []
     },
     {
      "Type": "ControlInfo",
      "Name": "52b0d912-c49a-48de-96c3-80ee7daf19a5",
      "HasDynamicProperties": false,
      "Template": {
       "Id": "http://microsoft.com/appmagic/testcase",
       "Version": "1.0",
       "LastModifiedTimestamp": "0",
       "Name": "TestCase",
       "FirstParty": true,
       "IsPremiumPcfControl": false,
       "IsCustomGroupControlTemplate": false,
       "CustomGroupControlTemplateName": "",
       "IsComponentDefinition": false,
       "OverridableProperties": {}
      },
      "Index": 0,
      "PublishOrderIndex": 0,
      "VariantName": "",
      "LayoutName": "",
      "MetaDataIDKey": "",
      "PersistMetaDataIDKey": false,
      "IsFromScreenLayout": false,
      "StyleName": "",
      "Parent": "e89e005b-ba17-4de2-9088-679b2e189bc7",
      "IsDataControl": true,
      "AllowAccessToGlobals": true,
      "OptimizeForDevices": "Off",
      "IsGroupControl": false,
      "IsAutoGenerated": false,
      "Rules": [
       {
        "Property": "DisplayName",
        "Category": "Data",
        "InvariantScript": "\"Cas 2\"",
        "RuleProviderType": "Unknown"
       },
       {
        "Property": "Description",
        "Category": "Data",
        "InvariantScript": "\"\"",
        "RuleProviderType": "Unknown"
       },
       {
        "Property": "TestStepsMetadata",
        "Category": "Data",
        "InvariantScript": "\"[{\"\"Description\"\":\"\"Trace(\\\"\"deux\\\"\")\"\",\"\"Rule\"\":\"\"Step1\"\",\"\"ScreenId\"\":null}]\"",
        "RuleProviderType": "Unknown"
       },
       {
        "Property": "Step1",
        "Category": "Behavior",
        "InvariantScript": "Trace(\"deux\")",
        "RuleProviderType": "Unknown"
       }
      ],
      "ControlPropertyState": [
       "DisplayName",
       "Description",
       "Step1",
       "TestStepsMetadata"
      ],
      "IsLocked": false,
      "ControlUniqueId": "10",
      "Children": []
     }
    ]
   },
   {
    "Type": "ControlInfo",
    "Name": "f1f3d920-29b5-40ac-a86a-95639825c37f",
    "HasDynamicProperties": false,
    "Template": {
     "Id": "http://microsoft.com/appmagic/testsuite",
     "Version": "1.0",
     "LastModifiedTimestamp": "0",
     "Name": "TestSuite",
     "FirstParty": true,
     "IsPremiumPcfControl": false,
     "IsCustomGroupControlTemplate": false,
     "CustomGroupControlTemplateName": "",
     "IsComponentDefinition": false,
     "OverridableProperties": {}
    },
    "Index": 1,
    "PublishOrderIndex": 0,
    "VariantName": "",
    "LayoutName": "",
    "MetaDataIDKey": "",
    "PersistMetaDataIDKey": false,
    "IsFromScreenLayout": false,
    "StyleName": "",
    "Parent": "Test_7F478737223C4B69",
    "IsDataControl": true,
    "AllowAccessToGlobals": true,
    "OptimizeForDevices": "Off",
    "IsGroupControl": false,
    "IsAutoGenerated": false,
    "Rules": [
     {
      "Property": "DisplayName",
      "Category": "Data",
      "InvariantScript": "\"Suite B\"",
      "RuleProviderType": "Unknown"
     },
     {
      "Property": "Description",
      "Category": "Data",
      "InvariantScript": "\"\"",
      "RuleProviderType": "Unknown"
     }
    ],
    "ControlPropertyState": [
     "DisplayName",
     "Description"
    ],
    "IsLocked": false,
    "ControlUniqueId": "13",
    "Children": [
     {
      "Type": "ControlInfo",
      "Name": "c96eb919-b5f3-4683-9890-98b4beb06576",
      "HasDynamicProperties": false,
      "Template": {
       "Id": "http://microsoft.com/appmagic/testcase",
       "Version": "1.0",
       "LastModifiedTimestamp": "0",
       "Name": "TestCase",
       "FirstParty": true,
       "IsPremiumPcfControl": false,
       "IsCustomGroupControlTemplate": false,
       "CustomGroupControlTemplateName": "",
       "IsComponentDefinition": false,
       "OverridableProperties": {}
      },
      "Index": 0,
      "PublishOrderIndex": 0,
      "VariantName": "",
      "LayoutName": "",
      "MetaDataIDKey": "",
      "PersistMetaDataIDKey": false,
      "IsFromScreenLayout": false,
      "StyleName": "",
      "Parent": "f1f3d920-29b5-40ac-a86a-95639825c37f",
      "IsDataControl": true,
      "AllowAccessToGlobals": true,
      "OptimizeForDevices": "Off",
      "IsGroupControl": false,
      "IsAutoGenerated": false,
      "Rules": [
       {
        "Property": "DisplayName",
        "Category": "Data",
        "InvariantScript": "\"Casse\"",
        "RuleProviderType": "Unknown"
       },
       {
        "Property": "Description",
        "Category": "Data",
        "InvariantScript": "\"\"",
        "RuleProviderType": "Unknown"
       }
      ],
      "ControlPropertyState": [
       "DisplayName",
       "Description"
      ],
      "IsLocked": false,
      "ControlUniqueId": "14",
      "Children": []
     }
    ]
   }
  ]
 }
}
12511 /tmp/tmp.cmiB6i8PeF/msapp/AppTests/2.json
/tmp/tmp.cmiB6i8PeF/msapp/Properties.json:ControlCount": {}
```


## Assistant

Le format est là : `msapp/AppTests/2.json`. Je regarde ce qui le référence ailleurs dans le paquet (index, compteurs d'ID).

**Tool Call: d=/tmp/tmp.cmiB6i8PeF; cd $d; grep -rl "AppTest\|Test_7F47" . ; cat msapr-header.json | head -40; node -e 'const p=require("./msapp/Properties.json");for(const k of Object.keys(p))console.log(k, JSON.stringify(p[k]).slice(0,120))'; grep -o '"ControlUniqueId":"[0-9]*"' msapp/Controls/*.json | sort -t'"' -k4 -n | tail -3**
Status: Completed

Terminal:
```
./msapp/AppCheckerResult.sarif
./msapp/AppTests/2.json
{
  "MsaprStructureVersion": "0.1",
  "UnpackedConfiguration": {
    "ContentTypes": [
      "PaYamlSourceCode"
    ]
  }
}Author ""
Name "PP Tests Studio"
Id "ee01dde1-874e-49d6-834b-307b3b63ed5a"
FileID "ee01dde1-874e-49d6-834b-307b3b63ed5a"
LocalConnectionReferences "{}"
LocalDatabaseReferences ""
LibraryDependencies "[]"
AppPreviewFlagsMap {"delayloadscreens":true,"errorhandling":true,"enableappembeddingux":false,"blockmovingcontrol":true,"projectionmapping"
DocumentLayoutWidth 1366
DocumentLayoutHeight 768
DocumentLayoutOrientation "landscape"
DocumentLayoutScaleToFit true
DocumentLayoutMaintainAspectRatio true
DocumentLayoutLockOrientation false
ShowStatusBar false
OriginatingVersion "1.349"
DocumentAppType "DesktopOrTablet"
DocumentType "App"
AppCreationSource "AppFromScratch"
AppDescription ""
ManualOfflineProfileId null
DefaultConnectedDataSourceMaxGetRowsCount 500
ContainsThirdPartyPcfControls false
ParserErrorCount 0
BindingErrorCount 0
ConnectionString ""
EnableInstrumentation false
ControlCount {}
AnalysisLoadTime 0.141227
Shell cwd was reset to C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit
```


**Tool Call: cd /tmp/tmp.cmiB6i8PeF; grep -o '"Name":"[^"]*"\|"ControlUniqueId":"[0-9]*"' msapp/Controls/*.json | paste - - | grep -v Template | head; grep -n -i "test" msapp/AppCheckerResult.sarif | head -5**
Status: Completed

Terminal:
```
1:{"$schema":"https://schemastore.azurewebsites.net/schemas/json/sarif-2.1.0-rtm.4.json","version":"2.1.0","runs":[{"results":[{"ruleId":"acc-ReadableScreenNameNeeded","ruleIndex":0,"message":{"id":"issue"},"locations":[{"physicalLocation":{"address":{"relativeAddress":0,"fullyQualifiedName":"Screen1"}},"logicalLocations":[{"fullyQualifiedName":"Screen1"}],"properties":{"module":"Screen1","type":"Screen1"}}],"properties":{"level":"Low"}},{"ruleId":"acc-AccessibleLabelNeeded","ruleIndex":1,"message":{"id":"issue"},"locations":[{"physicalLocation":{"address":{"relativeAddress":0,"fullyQualifiedName":"Screen1.txtTest.AccessibleLabel"}},"logicalLocations":[{"fullyQualifiedName":"Screen1.txtTest.AccessibleLabel"}],"properties":{"module":"Screen1","type":"Screen1.txtTest","member":"AccessibleLabel"}}],"properties":{"level":"Medium"}},{"ruleId":"app-CrossScreenEventDependencies","ruleIndex":2,"message":{"id":"issue"},"locations":[{"physicalLocation":{"address":{"relativeAddress":0,"fullyQualifiedName":"Test_7F478737223C4B69.'e89e005b-ba17-4de2-9088-679b2e189bc7'.'71e1434a-17d8-4e2a-863e-ab613d93c381'.Step1"}},"logicalLocations":[{"fullyQualifiedName":"Test_7F478737223C4B69.'e89e005b-ba17-4de2-9088-679b2e189bc7'.'71e1434a-17d8-4e2a-863e-ab613d93c381'.Step1"}],"properties":{"module":"Test_7F478737223C4B69","type":"Test_7F478737223C4B69.'e89e005b-ba17-4de2-9088-679b2e189bc7'.'71e1434a-17d8-4e2a-863e-ab613d93c381'","member":"Step1"}}],"properties":{"level":"Medium"}},{"ruleId":"app-CrossScreenEventDependencies","ruleIndex":2,"message":{"id":"issue"},"locations":[{"physicalLocation":{"address":{"relativeAddress":0,"fullyQualifiedName":"Test_7F478737223C4B69.'e89e005b-ba17-4de2-9088-679b2e189bc7'.'71e1434a-17d8-4e2a-863e-ab613d93c381'.Step2"}},"logicalLocations":[{"fullyQualifiedName":"Test_7F478737223C4B69.'e89e005b-ba17-4de2-9088-679b2e189bc7'.'71e1434a-17d8-4e2a-863e-ab613d93c381'.Step2"}],"properties":{"module":"Test_7F478737223C4B69","type":"Test_7F478737223C4B69.'e89e005b-ba17-4de2-9088-679b2e189bc7'.'71e1434a-17d8-4e2a-863e-ab613d93c381'","member":"Step2"}}],"properties":{"level":"Medium"}},{"ruleId":"app-CrossScreenEventDependencies","ruleIndex":2,"message":{"id":"issue"},"locations":[{"physicalLocation":{"address":{"relativeAddress":0,"fullyQualifiedName":"Test_7F478737223C4B69.'e89e005b-ba17-4de2-9088-679b2e189bc7'.'71e1434a-17d8-4e2a-863e-ab613d93c381'.Step3"}},"logicalLocations":[{"fullyQualifiedName":"Test_7F478737223C4B69.'e89e005b-ba17-4de2-9088-679b2e189bc7'.'71e1434a-17d8-4e2a-863e-ab613d93c381'.Step3"}],"properties":{"module":"Test_7F478737223C4B69","type":"Test_7F478737223C4B69.'e89e005b-ba17-4de2-9088-679b2e189bc7'.'71e1434a-17d8-4e2a-863e-ab613d93c381'","member":"Step3"}}],"properties":{"level":"Medium"}}],"tool":{"driver":{"name":"PowerApps app checker","fullName":"PowerApps app checker","version":"1.349","rules":[{"id":"acc-ReadableScreenNameNeeded","messageStrings":{"issue":{"text":"Revise screen name"}},"properties":{"howToFix":["Give the screen  a title that describes what's on the screen or what it's used for."],"whyFix":"People who are blind, have low vision, or a reading disability rely on screen titles to navigate using the screen reader. ","level":"Low","componentType":"app","primaryCategory":"accessibility"}},{"id":"acc-AccessibleLabelNeeded","messageStrings":{"issue":{"text":"Missing accessible label"}},"properties":{"howToFix":["Edit the accessible label property to describe the item."],"whyFix":"If there's no accessible text, people who can’t see the screen won't understand what’s in images and controls.","level":"Medium","componentType":"app","primaryCategory":"accessibility"}},{"id":"app-CrossScreenEventDependencies","messageStrings":{"issue":{"text":"La règle d’événement fait référence à un contrôle sur un autre écran"}},"properties":{"howToFix":["Déplacez le travail vers un événement sur l’écran propriétaire (par exemple, Screen.OnVisible), ou transmettez l’état entre les écrans en utilisant le paramètre de contexte de Navigate ou une variable globale, puis réagissez-y sur l’écran cible."],"whyFix":"Les règles d’événement (telles que OnStart, OnVisible et OnSelect) qui font référence aux contrôles d’autres écrans forcent ces écrans à se charger et à s’initialiser plus tôt, même si l’utilisateur ne s’y rend jamais. Cela peut ralentir nettement le démarrage et la navigation de l’application.","componentType":"app","primaryCategory":"performance","level":"Medium"}}]}},"invocations":[{"executionSuccessful":true}],"columnKind":"utf16CodeUnits"}]}
Shell cwd was reset to C:\Users\delaunayg\Documents\Développement\worktrees\pp-toolkit\focal-fern\pp-toolkit
```


**Tool Call: mkdir -p reference/apptests && cp /tmp/tmp.cmiB6i8PeF/msapp/AppTests/2.json reference/apptests/studio-sample.json && git status --short**
Status: Completed

Terminal:
```
?? reference/apptests/





```


## Assistant

Le `pp pull` est fait dans le worktree. J'ai trouvé le format et il est simple : un seul fichier **`msapp/AppTests/2.json`** dans le `.msapr`. J'en ai gardé une copie de référence dans `reference/apptests/studio-sample.json`.

## Structure relevée

```
AppTest  (Name "Test_<16 hex>", ControlUniqueId "2")
  Rules: OnTestStart, OnTestComplete, OnTestSuiteComplete
  └ TestSuite (Name = GUID = __PATestSuiteId du play link)
      Rules: DisplayName, Description
      └ TestCase (Name = GUID = __PATestCaseId)
          Rules: DisplayName, Description, Step1…StepN,
                 TestStepsMetadata = JSON [{Description, Rule:"StepN", ScreenId:null}]
```

## Tes écarts, vérifiés dans le fichier

- **`;` ou `,`** : le fichier stocke les formules avec des `,` (`InvariantScript`). Studio traduit selon la locale, donc le YAML sera écrit avec des virgules, comme les `.pa.yaml`.
- **Descriptions auto-remplies** : elles sont bien stockées telles que Studio les a recopiées, en version locale (avec `;`). Dans le YAML, `Description` restera optionnelle et je mettrai la formule à la place si elle manque, comme Studio.
- **Propriétés globales** : `OnTestCaseStart` n'existe pas par suite, tu avais raison. Les noms internes sont `OnTestStart`, `OnTestComplete` et `OnTestSuiteComplete`. Dans le YAML, je garde les noms affichés dans Studio et la doc (`OnTestCaseStart`…), et seulement au niveau de l'app.
- **Identifiants** : suites et cas sont identifiés par un GUID. Ce sont eux qui font les play links, donc je les garderai stables.

## Correction de la conception

`OnTestCaseStart` sort des fichiers de suite et va dans `apps/<App>/tests/_app.yaml`, avec les deux autres. Le reste est inchangé.

Le paquet contient deux points que je dois encore relever avant d'écrire du code :
- **Numérotation des ID** : les tests ont les `ControlUniqueId` 2, 8, 9, 10, 13 et 14, alors que les contrôles des écrans sont dans `Controls/1.json` et `Controls/4.json`. Il faut que je comprenne comment ces numéros sont attribués, pour ne pas créer de collision en ajoutant des tests.
- **Nom de fichier** : le fichier s'appelle `2.json`, c'est-à-dire l'ID du contrôle `AppTest`. Pour une app sans tests, il faudra le créer en suivant cette règle.

Je continue sur l'implémentation : `pp apps tests pull`, écriture dans `pp apps sync`, validateur `pa-tests`, puis un aller-retour push → Studio pour vérifier. Pour cette vérification, je t'enverrai une deuxième fiche Chrome.

## User

ok parfait vazy

**Tool Call: wc -l core/*.mjs cli/commands/* validators/index.mjs validators/pa-settings/* validators/tables-schema/* 2>/dev/null; ls validators/pa-settings validators/pa-formulas engine/fx**
Status: Completed

Terminal:
```
   112 core/auth.mjs
   244 core/canvas-datasources.mjs
   213 core/canvas-settings.mjs
    54 core/dataverse.mjs
    16 core/fs.mjs
    22 core/languages.mjs
    51 core/pac.mjs
    51 core/project.mjs
    34 core/prompt.mjs
    28 core/solution.mjs
   406 core/tables-pull.mjs
   811 core/tables.mjs
    50 core/yaml-schema.mjs
    86 core/zip.mjs
   206 cli/commands/apps.mjs
     9 cli/commands/check.mjs
   137 cli/commands/init.mjs
     5 cli/commands/maker.mjs
     7 cli/commands/pack.mjs
     7 cli/commands/pull.mjs
    11 cli/commands/push.mjs
     9 cli/commands/status.mjs
   113 cli/commands/tables.mjs
     9 cli/commands/validate.mjs
    43 validators/index.mjs
    46 validators/pa-settings/index.mjs
   111 validators/tables-schema/index.mjs
  2891 total
engine/fx:
AppChecker.cs
CanvasEngine.cs
CanvasLibrary.cs
Model.cs
PpFx.csproj
Program.cs
Types.cs
index.mjs

validators/pa-formulas:
fixtures
index.mjs
model.mjs
test.mjs

validators/pa-settings:
index.mjs
```


**Tool Call: cat core/zip.mjs core/canvas-settings.mjs cli/commands/apps.mjs validators/index.mjs validators/pa-settings/index.mjs core/yaml-schema.mjs**
Status: Completed

Terminal:
```
<persisted-output>
Output too large (39.3KB). Full output saved to: C:\Users\delaunayg\.claude\projects\C--Users-delaunayg-Documents-D-veloppement-worktrees-pp-toolkit-focal-fern-pp-toolkit\7477b2ae-c55d-4fe7-9d55-a672a42fd0dd\tool-results\bj3f06bfg.txt

Preview (first 2KB):
// Lecture et remplacement d'une entrée d'archive zip (.msapp, .msapr), sans dépendance : répertoire central, puis inflate / deflate
import { readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';

const normalize = (path) => path.replace(/\\/g, '/').toLowerCase();

// Entrées du répertoire central : { name, method, crc, size, rawSize, local (position de l'en-tête local), central (en-tête brut) }
function entries(buf, file) {
  let end = buf.length - 22;
  while (end >= Math.max(0, buf.length - 65557) && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0 || buf.readUInt32LE(end) !== 0x06054b50) throw new Error(`${file} : archive zip illisible`);
  const count = buf.readUInt16LE(end + 10);
  let pos = buf.readUInt32LE(end + 16);
  const list = [];
  for (let i = 0; i < count; i++) {
    const nameLength = buf.readUInt16LE(pos + 28);
    const length = 46 + nameLength + buf.readUInt16LE(pos + 30) + buf.readUInt16LE(pos + 32);
    const entry = {
      name: buf.toString('utf8', pos + 46, pos + 46 + nameLength),
      method: buf.readUInt16LE(pos + 10),
      crc: buf.readUInt32LE(pos + 16),
      size: buf.readUInt32LE(pos + 20),
      rawSize: buf.readUInt32LE(pos + 24),
      local: buf.readUInt32LE(pos + 42),
      central: Buffer.from(buf.subarray(pos, pos + length)),
    };
    if ([entry.size, entry.rawSize, entry.local].includes(0xffffffff)) throw new Error(`${file} : archive zip64 non prise en charge`);
    list.push(entry);
    pos += length;
  }
  return list;
}

// Remplace le contenu de la première entrée dont le chemin se termine par suffix (erreur si absente), archive réécrite.
// Les autres entrées sont recopiées telles quelles ; en-têtes locaux reconstruits d'après le répertoire central.
export function writeZipEntry(file, suffix, content) {
  const buf = readFileSync(file);
  const list = entries(buf, file);
...
</persisted-output>
```


**Tool Call: Read C:\Users\delaunayg\.claude\projects\C--Users-delaunayg-Documents-D-veloppement-worktrees-pp-toolkit-focal-fern-pp-toolkit\7477b2ae-c55d-4fe7-9d55-a672a42fd0dd\tool-results\bj3f06bfg.txt**
Status: Completed

```
1	// Lecture et remplacement d'une entrée d'archive zip (.msapp, .msapr), sans dépendance : répertoire central, puis inflate / deflate
2	import { readFileSync, writeFileSync } from 'node:fs';
3	import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';
4	
5	const normalize = (path) => path.replace(/\\/g, '/').toLowerCase();
6	
7	// Entrées du répertoire central : { name, method, crc, size, rawSize, local (position de l'en-tête local), central (en-tête brut) }
8	function entries(buf, file) {
9	  let end = buf.length - 22;
10	  while (end >= Math.max(0, buf.length - 65557) && buf.readUInt32LE(end) !== 0x06054b50) end--;
11	  if (end < 0 || buf.readUInt32LE(end) !== 0x06054b50) throw new Error(`${file} : archive zip illisible`);
12	  const count = buf.readUInt16LE(end + 10);
13	  let pos = buf.readUInt32LE(end + 16);
14	  const list = [];
15	  for (let i = 0; i < count; i++) {
16	    const nameLength = buf.readUInt16LE(pos + 28);
17	    const length = 46 + nameLength + buf.readUInt16LE(pos + 30) + buf.readUInt16LE(pos + 32);
18	    const entry = {
19	      name: buf.toString('utf8', pos + 46, pos + 46 + nameLength),
20	      method: buf.readUInt16LE(pos + 10),
21	      crc: buf.readUInt32LE(pos + 16),
22	      size: buf.readUInt32LE(pos + 20),
23	      rawSize: buf.readUInt32LE(pos + 24),
24	      local: buf.readUInt32LE(pos + 42),
25	      central: Buffer.from(buf.subarray(pos, pos + length)),
26	    };
27	    if ([entry.size, entry.rawSize, entry.local].includes(0xffffffff)) throw new Error(`${file} : archive zip64 non prise en charge`);
28	    list.push(entry);
29	    pos += length;
30	  }
31	  return list;
32	}
33	
34	// Remplace le contenu de la première entrée dont le chemin se termine par suffix (erreur si absente), archive réécrite.
35	// Les autres entrées sont recopiées telles quelles ; en-têtes locaux reconstruits d'après le répertoire central.
36	export function writeZipEntry(file, suffix, content) {
37	  const buf = readFileSync(file);
38	  const list = entries(buf, file);
39	  const target = list.find((e) => normalize(e.name).endsWith(normalize(suffix)));
40	  if (!target) throw new Error(`${file} : entrée ${suffix} absente`);
41	
42	  const parts = [];
43	  const centrals = [];
44	  let offset = 0;
45	  for (const e of list) {
46	    const start = e.local + 30 + buf.readUInt16LE(e.local + 26) + buf.readUInt16LE(e.local + 28);
47	    let data = buf.subarray(start, start + e.size);
48	    const central = e.central;
49	    if (e === target) {
50	      data = deflateRawSync(content);
51	      central.writeUInt16LE(8, 10);
52	      central.writeUInt32LE(crc32(content), 16);
53	      central.writeUInt32LE(data.length, 20);
54	      central.writeUInt32LE(content.length, 24);
55	    }
56	    // Pas de descripteur de données après le contenu : tailles et CRC dans l'en-tête local
57	    central.writeUInt16LE(central.readUInt16LE(8) & ~0x8, 8);
58	    const name = central.subarray(46, 46 + central.readUInt16LE(28));
59	    const local = Buffer.alloc(30);
60	    local.writeUInt32LE(0x04034b50, 0);
61	    central.copy(local, 4, 6, 26); // version requise, drapeaux, méthode, heure, date, CRC, tailles
62	    local.writeUInt16LE(name.length, 26);
63	    central.writeUInt32LE(offset, 42);
64	    parts.push(local, name, data);
65	    centrals.push(central);
66	    offset += local.length + name.length + data.length;
67	  }
68	  const directory = Buffer.concat(centrals);
69	  const end = Buffer.alloc(22);
70	  end.writeUInt32LE(0x06054b50, 0);
71	  end.writeUInt16LE(list.length, 8);
72	  end.writeUInt16LE(list.length, 10);
73	  end.writeUInt32LE(directory.length, 12);
74	  end.writeUInt32LE(offset, 16);
75	  writeFileSync(file, Buffer.concat([...parts, directory, end]));
76	}
77	
78	// Contenu de la première entrée dont le chemin (séparateurs / ou \) se termine par suffix, undefined sinon
79	export function readZipEntry(file, suffix) {
80	  const buf = readFileSync(file);
81	  const entry = entries(buf, file).find((e) => normalize(e.name).endsWith(normalize(suffix)));
82	  if (!entry) return undefined;
83	  const start = entry.local + 30 + buf.readUInt16LE(entry.local + 26) + buf.readUInt16LE(entry.local + 28);
84	  const data = buf.subarray(start, start + entry.size);
85	  return entry.method === 0 ? data : inflateRawSync(data);
86	}
87	// Réglages d'une canvas app (Studio : Paramètres), déclarés dans apps/<App>/settings.yaml en noms lisibles et écrits dans
88	// msapp/Properties.json du .msapr par `pp apps sync` (et msapp/Header.json pour le moteur d'analyse). Correspondances relevées par allers-retours Studio (changer un réglage,
89	// publier, pp pull, diff) : reference/app-settings.md. Seuls les réglages listés dans le fichier sont imposés, les autres
90	// gardent la valeur de l'app.
91	import { existsSync, readdirSync, readFileSync } from 'node:fs';
92	import { join } from 'node:path';
93	import { parse } from 'yaml';
94	import { readZipEntry, writeZipEntry } from './zip.mjs';
95	
96	export const SETTINGS = 'settings.yaml';
97	const PROPERTIES = 'msapp/Properties.json';
98	const HEADER = 'msapp/Header.json';
99	
100	// Limite de lignes de données : bornes de Studio
101	const MAX_ROWS = 2000;
102	
103	// Vérifié : correspondance vue dans un diff après bascule dans Studio (sinon déduite du libellé)
104	const property = (key, type) => ({ get: (p) => p[key], set: (p, v) => { p[key] = v; }, type, verified: true });
105	const flag = (key, verified = true) => ({
106	  flag: key, verified, type: 'boolean',
107	  get: (p) => p.AppPreviewFlagsMap?.[key],
108	  set: (p, v) => { p.AppPreviewFlagsMap = { ...p.AppPreviewFlagsMap, [key]: v }; },
109	});
110	
111	// Section de settings.yaml → réglage → { label (Studio), tab, get, set, header?, type, values?, flag?, verified }
112	// Mises à jour : la valeur YAML est celle de l'indicateur. Pour les libellés Studio « Désactiver… », Activé dans Studio = false.
113	export const CATALOG = {
114	  General: {
115	    Description: { label: 'Description', ...property('AppDescription', 'string') },
116	    DataRowLimit: { label: 'Limite de lignes de données', ...property('DefaultConnectedDataSourceMaxGetRowsCount', 'integer') },
117	    DebugPublishedApp: { label: 'Déboguer l\'application publiée', ...flag('generatedebugpublishedapp') },
118	    AutoCreateEnvironmentVariables: { label: 'Créer automatiquement des variables d\'environnement pendant l\'ajout de sources de données', ...flag('autocreateenvironmentvariables') },
119	    AppOnStart: { label: 'Activer la propriété App.OnStart', ...flag('enableonstart') },
120	    // Studio ajoute en plus un écran avec un bouton de synchronisation hors connexion ; ici, seul l'indicateur est écrit
121	    Offline: { label: 'Peut être utilisé hors connexion', ...flag('enabledataverseoffline') },
122	  },
123	  Display: {
124	    Layout: {
125	      label: 'Disposition de l\'application', type: 'enum', values: ['Responsive', 'Fixed'], verified: true,
126	      get: (p) => (p.DocumentLayoutScaleToFit ? 'Fixed' : 'Responsive'),
127	      set: (p, v) => { p.DocumentLayoutScaleToFit = v === 'Fixed'; },
128	    },
129	    // Largeur et hauteur permutées comme dans Studio ; les contrôles ne sont pas redimensionnés (Studio les réduit, à chaque bascule)
130	    Orientation: {
131	      label: 'Orientation', type: 'enum', values: ['Portrait', 'Landscape'], verified: true,
132	      get: (p) => (p.DocumentLayoutOrientation === 'landscape' ? 'Landscape' : 'Portrait'),
133	      set: (p, v) => {
134	        const landscape = v === 'Landscape';
135	        const [small, large] = [p.DocumentLayoutWidth, p.DocumentLayoutHeight].sort((a, b) => a - b);
136	        Object.assign(p, { DocumentLayoutOrientation: landscape ? 'landscape' : 'portrait', DocumentLayoutWidth: landscape ? large : small, DocumentLayoutHeight: landscape ? small : large });
137	      },
138	    },
139	    MaintainAspectRatio: { label: 'Verrouiller le rapport hauteur/largeur', ...property('DocumentLayoutMaintainAspectRatio', 'boolean') },
140	    LockOrientation: { label: 'Verrouiller l\'orientation', ...property('DocumentLayoutLockOrientation', 'boolean') },
141	    ShowStatusBar: { label: 'Afficher la zone de notifications de l\'appareil mobile', ...property('ShowStatusBar', 'boolean') },
142	  },
143	  Updates: {
144	    // Nouveau
145	    ModernControls: { label: 'Contrôles et thèmes modernes', tab: 'Nouveau', ...flag('fluentv9controlspreview') },
146	    // Repris aussi dans Header.json, comme Studio
147	    NewAnalysisEngine: {
148	      label: 'Nouveau moteur d\'analyse et nouvelles fonctions définies par l\'utilisateur', tab: 'Nouveau', ...flag('dataflowanalysisenabled'),
149	      header: (h, v) => { h.AnalysisOptions = { ...h.AnalysisOptions, DataflowAnalysisEnabled: v, DataflowAnalysisFlagStateToggledByUser: true }; },
150	    },
151	    ExpandedSaveDataSupport: { label: 'Prise en charge média étendue pour les SaveData sur les applications mobiles Power Apps', tab: 'Nouveau', ...flag('expandedsavedatasupport') },
152	    CopilotCommentFormulas: { label: 'Formules générées avec les commentaires par Copilot', tab: 'Nouveau', ...flag('commentgeneratedformulasv2') },
153	    SharePointSelects: { label: 'Sélection de colonne explicite pour SharePoint Online', tab: 'Nouveau', ...flag('sharepointselectsenabled') },
154	    UpdateIfDelegation: { label: 'Activer la délégation pour UpdateIf et RemoveIf', tab: 'Nouveau', ...flag('enableupdateifdelegation') },
155	    OptimizeStartScreenLoad: { label: 'Activer le chargement des écrans inutilisés avec App.StartScreen', tab: 'Nouveau', ...flag('optimizestartscreenpublishedappload') },
156	    EnhancedComponentProperties: { label: 'Propriétés du composant amélioré', tab: 'Nouveau', ...flag('behaviorpropertyui', false) },
157	    UserDefinedTypes: { label: 'Types définis par l\'utilisateur', tab: 'Nouveau', ...flag('userdefinedtypes') },
158	    // Aperçu
159	    KeepRecentScreensLoaded: { label: 'Conserver en mémoire les écrans visités récemment', tab: 'Aperçu', ...flag('keeprecentscreensloaded') },
160	    EditInCopilotStudio: { label: 'Modifier dans Copilot Studio', tab: 'Aperçu', ...flag('enableeditinmcs') },
161	    NativeMobileRendering: { label: 'Optimiser pour les appareils', tab: 'Aperçu', ...flag('mobilenativerendering') },
162	    CopilotCreateFormula: { label: 'Copilot pour les formules', tab: 'Aperçu', ...flag('enablecreateaformula') },
163	    ProactiveControlRename: { label: 'Changement de nom du contrôle proactif', tab: 'Aperçu', ...flag('proactivecontrolrename') },
164	    // Expérimental
165	    EmbeddingUx: { label: 'Optimiser l\'apparence de l\'incorporation', tab: 'Expérimental', ...flag('enableappembeddingux') },
166	    AppInsightsErrorTracing: { label: 'Transmettre des erreurs à Azure Application Insights', tab: 'Expérimental', ...flag('appinsightserrortracing') },
167	    AppInsightsCorrelationTracing: { label: 'Activer le suivi de corrélation d\'Azure Application Insights', tab: 'Expérimental', ...flag('appinstrumentationcorrelationtracing') },
168	    WebBarcodeScanner: { label: 'Scanneur de codes-barres web', tab: 'Expérimental', ...flag('webbarcodescanner') },
169	    RowScopeRelationships: { label: 'Relations un-à-plusieurs et plusieurs-à-plusieurs de l\'étendue d\'enregistrement', tab: 'Expérimental', ...flag('enablerowscopeonetonexpand') },
170	    ImprovedKeyboardNavigation: { label: 'Amélioration de la navigation au clavier du canevas', tab: 'Expérimental', ...flag('improvedtabstopbehavior') },
171	    PdfFunction: { label: 'Fonction PDF', tab: 'Expérimental', ...flag('pdffunction') },
172	    SmartEmailValidation: { label: 'Validation intelligente de l\'adresse e-mail', tab: 'Expérimental', ...flag('smartemaildatacard') },
173	    FasterOfflineSync: { label: 'Synchronisation hors connexion plus rapide', tab: 'Expérimental', ...flag('offlineprofilegenerationemitscolumns') },
174	    // Mis hors service : les libellés « Désactiver… » sont inversés
175	    ExportImportComponents: { label: 'Exporter et importer les composants', tab: 'Mis hors service', ...flag('exportimportcomponents2') },
176	    ExperimentalSqlConnector: { label: 'Activer le connecteur amélioré de Microsoft SQL Server (inversé)', tab: 'Mis hors service', ...flag('useexperimentalsqlconnector') },
177	    DataverseActions: { label: 'Désactiver l\'accès aux actions Microsoft Dataverse', tab: 'Mis hors service', ...flag('dataverseactionsenabled') },
178	    ExplicitColumnSelection: { label: 'Désactiver la sélection de colonnes explicites', tab: 'Mis hors service', ...flag('projectionmapping') },
179	    ErrorHandling: { label: 'Désactiver la gestion des erreurs au niveau des formules', tab: 'Mis hors service', ...flag('errorhandling') },
180	    DelayLoadScreens: { label: 'Désactiver le chargement retardé', tab: 'Mis hors service', ...flag('delayloadscreens') },
181	    NonBlockingOnStart: { label: 'Désactiver la règle OnStart non bloquante', tab: 'Mis hors service', ...flag('usenonblockingonstartrule') },
182	    DelayControlRendering: { label: 'Désactiver l\'optimisation du niveau de performance pour les contrôles masqués', tab: 'Mis hors service', ...flag('delaycontrolrendering') },
183	    SimplifiedTabIndex: { label: 'Désactiver l\'index d\'onglet simplifié', tab: 'Mis hors service', ...flag('zeroalltabindexes') },
184	    FormulaDataPrefetch: { label: 'Désactiver la pré-extraction au niveau des formules', tab: 'Mis hors service', ...flag('formuladataprefetch') },
185	    ExcelOnlineBusinessV2: { label: 'Désactiver le nouveau format de date du connecteur Microsoft Excel Online Business', tab: 'Mis hors service', ...flag('enableexcelonlinebusinessv2connector') },
186	    SaveLoadClearDataOnWeb: { label: 'Désactivez SaveData, LoadData et ClearData sur le lecteur web.', tab: 'Mis hors service', ...flag('enablesaveloadcleardataonweb') },
187	    DataTableV2: { label: 'Activer la sélection améliorée du contrôle de table de données et la propriété Value', tab: 'Mis hors service', ...flag('datatablev2control') },
188	  },
189	};
190	
191	// Flags : indicateurs bruts de AppPreviewFlagsMap absents de l'écran Paramètres (powerfxv1…), par leur nom de clé
192	const FLAGS = 'Flags';
193	
194	// Réglages de settings.yaml : [{ section, name, value, setting }], undefined sans fichier. Erreurs de forme levées.
195	export function declaredSettings(appDir) {
196	  const file = join(appDir, SETTINGS);
197	  if (!existsSync(file)) return undefined;
198	  const data = parse(readFileSync(file, 'utf8')) ?? {};
199	  const fail = (message) => { throw new Error(`${SETTINGS} : ${message}`); };
200	  if (typeof data !== 'object' || Array.isArray(data)) fail('le fichier doit contenir des sections (General, Display, Updates, Flags)');
201	  const result = [];
202	  for (const [section, entries] of Object.entries(data)) {
203	    if (section !== FLAGS && !CATALOG[section]) fail(`section inconnue '${section}' (${[...Object.keys(CATALOG), FLAGS].join(', ')})`);
204	    if (entries === null) continue;
205	    if (typeof entries !== 'object' || Array.isArray(entries)) fail(`${section} doit contenir des réglages (Nom: valeur)`);
206	    for (const [name, value] of Object.entries(entries)) {
207	      if (section === FLAGS && !/^[a-z0-9]+$/.test(name)) fail(`Flags.${name} : nom de clé de AppPreviewFlagsMap attendu (minuscules, ex. powerfxv1)`);
208	      const setting = section === FLAGS ? flag(name) : CATALOG[section][name];
209	      if (!setting) fail(`réglage inconnu '${section}.${name}' (voir reference/app-settings.md)`);
210	      checkValue(`${section}.${name}`, setting, value, fail);
211	      // Power Fx 1.0 : non proposé par Studio, et une app poussée avec l'indicateur ne s'ouvre plus dans Studio (relevé le 28/10/2026)
212	      if (section === FLAGS && name === 'powerfxv1' && value === true) fail('Flags.powerfxv1 : true refusé (Studio ne propose pas Power Fx 1.0, et une app poussée avec cet indicateur ne s’ouvre plus)');
213	      result.push({ section, name, value, setting });
214	    }
215	  }
216	  return result;
217	}
218	
219	function checkValue(path, setting, value, fail) {
220	  const ok = {
221	    boolean: typeof value === 'boolean',
222	    string: typeof value === 'string',
223	    integer: Number.isInteger(value) && value >= 1 && value <= MAX_ROWS,
224	    enum: setting.values?.includes(value),
225	  }[setting.type];
226	  if (ok) return;
227	  const expected = { boolean: 'true ou false', string: 'un texte', integer: `un entier de 1 à ${MAX_ROWS}`, enum: setting.values?.join(' ou ') }[setting.type];
228	  fail(`${path} : ${JSON.stringify(value)}, attendu ${expected}`);
229	}
230	
231	export function readProperties(msapr) {
232	  return JSON.parse(readZipEntry(msapr, PROPERTIES).toString('utf8').replace(/^﻿/, ''));
233	}
234	
235	// Réglages dont la valeur du .msapr diffère : [{ section, name, from, to }]
236	export function settingsDiff(properties, declared) {
237	  return declared.filter(({ setting, value }) => setting.get(properties) !== value)
238	    .map(({ section, name, setting, value }) => ({ section, name, from: setting.get(properties), to: value }));
239	}
240	
241	// Propriétés après application des réglages déclarés (copie)
242	export function resolve(properties, declared) {
243	  const result = structuredClone(properties);
244	  for (const { setting, value } of declared) setting.set(result, value);
245	  return result;
246	}
247	
248	// Dépendances imposées par Studio (il refuse la bascule) : messages d'erreur sur l'état des propriétés
249	export function dependencyErrors(properties) {
250	  const on = (name) => CATALOG.Updates[name].get(properties) !== false;
251	  if (on('NewAnalysisEngine')) return [];
252	  return ['ModernControls', 'UserDefinedTypes'].filter(on)
253	    .map((name) => `Updates.NewAnalysisEngine à false exige Updates.${name} à false (Studio refuse sinon)`);
254	}
255	
256	// Écrit les réglages déclarés dans le .msapr ; renvoie les changements (vide : fichier non réécrit)
257	export function applySettings(msapr, declared) {
258	  const before = readProperties(msapr);
259	  const changes = settingsDiff(before, declared);
260	  if (!changes.length) return changes;
261	  const properties = resolve(before, declared);
262	  const errors = dependencyErrors(properties);
263	  if (errors.length) throw new Error(`${SETTINGS} : ${errors.join(' ; ')}`);
264	  writeZipEntry(msapr, PROPERTIES, Buffer.from(JSON.stringify(properties, null, 2)));
265	  const headed = declared.filter(({ setting }) => setting.header);
266	  if (headed.length) {
267	    const header = JSON.parse(readZipEntry(msapr, HEADER).toString('utf8').replace(/^﻿/, ''));
268	    for (const { setting, value } of headed) setting.header(header, value);
269	    writeZipEntry(msapr, HEADER, Buffer.from(JSON.stringify(header)));
270	  }
271	  return changes;
272	}
273	
274	// Tags du meta.xml de la solution qui répètent l'affichage (Studio les recalcule seulement à l'enregistrement) ;
275	// renvoie le meta.xml mis à jour, ou undefined s'il est déjà à jour
276	export function updateTags(metaXml, properties) {
277	  const match = metaXml.match(/<Tags>(.*)<\/Tags>/);
278	  if (!match) return undefined;
279	  const tags = JSON.parse(match[1].replace(/&quot;/g, '"'));
280	  const portrait = properties.DocumentLayoutOrientation !== 'landscape';
281	  const lock = properties.DocumentLayoutLockOrientation;
282	  const wanted = {
283	    primaryDeviceWidth: String(properties.DocumentLayoutWidth),
284	    primaryDeviceHeight: String(properties.DocumentLayoutHeight),
285	    supportsPortrait: String(!lock || portrait),
286	    supportsLandscape: String(!lock || !portrait),
287	    showStatusBar: String(properties.ShowStatusBar),
288	  };
289	  if (Object.entries(wanted).every(([k, v]) => tags[k] === v)) return undefined;
290	  return metaXml.replace(match[0], `<Tags>${JSON.stringify({ ...tags, ...wanted })}</Tags>`);
291	}
292	
293	// Conteneurs AutoLayout dans Src/*.pa.yaml (disposition réactive), pour signaler une app en disposition fixe
294	export function autoLayoutFiles(appDir) {
295	  const src = join(appDir, 'Src');
296	  if (!existsSync(src)) return [];
297	  return readdirSync(src, { recursive: true }).map(String).filter((f) => f.endsWith('.pa.yaml'))
298	    .filter((f) => /^\s*Variant:\s*AutoLayout\s*$/m.test(readFileSync(join(src, f), 'utf8')));
299	}
300	// pp apps [sync|add-table|new] : tables Dataverse (apps/<App>/datasources.yaml) et réglages (apps/<App>/settings.yaml)
301	// des canvas apps, écrits dans le .msapr comme Studio le ferait. Ensuite, pp pack / pp push ; pa-formulas les voit dès l'écriture.
302	import { randomBytes, randomUUID } from 'node:crypto';
303	import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
304	import { basename, join, relative } from 'node:path';
305	import { styleText } from 'node:util';
306	import { addTable, declaredTables, DECLARATION, entityCatalog, msaprOf, readSources, removeTable, tableEntries, tablesIn, writeDeclaration, writeSources } from '../../core/canvas-datasources.mjs';
307	import { applySettings, declaredSettings, readProperties, SETTINGS, updateTags } from '../../core/canvas-settings.mjs';
308	import { connect } from '../../core/dataverse.mjs';
309	import { pac } from '../../core/pac.mjs';
310	import { confirm } from '../../core/prompt.mjs';
311	import { solutionSrc } from '../../core/solution.mjs';
312	import { readZipEntry, writeZipEntry } from '../../core/zip.mjs';
313	
314	function appDirs(project) {
315	  if (!existsSync(project.paths.apps)) return [];
316	  return readdirSync(project.paths.apps, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(project.paths.apps, e.name));
317	}
318	
319	function appDir(project, name) {
320	  const dirs = appDirs(project);
321	  const dir = dirs.find((d) => basename(d).toLowerCase() === name.toLowerCase());
322	  if (!dir) throw new Error(`App inconnue : ${name} (apps/ : ${dirs.map((d) => basename(d)).join(', ') || 'aucune'})`);
323	  return dir;
324	}
325	
326	// Connexion v9.0 et catalogue des tables, établis au premier appel puis partagés entre les apps (aucun appel : hors ligne)
327	function session(project) {
328	  let pending;
329	  return () => pending ??= (async () => {
330	    console.log(styleText('gray', `Connexion à ${project.envUrl}…`));
331	    const dv = await connect(project, { version: '9.0' });
332	    return { dv, catalog: await entityCatalog(dv) };
333	  })();
334	}
335	
336	async function generate(ctx, table) {
337	  const { dv, catalog } = await ctx();
338	  if (!catalog.has(table)) throw new Error(`Table inconnue dans l'environnement : ${table}`);
339	  return tableEntries(dv, table, catalog);
340	}
341	
342	// Met le .msapr en accord avec datasources.yaml : tables déclarées absentes générées (toutes avec refresh), tables non
343	// déclarées retirées après confirmation. Les tables présentes ne sont pas régénérées : pp tables apply le fait quand elles changent
344	async function syncApp(project, ctx, dir, { yes, refresh }) {
345	  const msapr = msaprOf(dir);
346	  const declared = declaredTables(dir);
347	  let sources = readSources(msapr);
348	  const removed = tablesIn(sources).filter((t) => !declared.includes(t.logicalName.toLowerCase()));
349	  console.log(styleText('bold', `\n${relative(project.root, dir)}`));
350	
351	  if (removed.length) {
352	    for (const t of removed) console.log(`${styleText('red', '-')} ${t.logicalName} (« ${t.name} »), absente de ${DECLARATION}`);
353	    const ok = yes || (process.stdin.isTTY && await confirm('Retirer ces tables de l\'app ?', 'n'));
354	    if (ok) for (const t of removed) sources = removeTable(sources, t.logicalName);
355	    else console.log(styleText('yellow', `Tables gardées : ajoute-les à ${DECLARATION} pour ne plus voir ce message${process.stdin.isTTY ? '' : ', ou relance avec --yes pour les retirer'}.`));
356	  }
357	  const present = new Set(tablesIn(sources).map((t) => t.logicalName.toLowerCase()));
358	  const kept = refresh ? [] : declared.filter((t) => present.has(t));
359	  if (kept.length) console.log(styleText('gray', `= ${kept.join(', ')} : déjà dans l'app, non régénérée(s) (--refresh pour relire leur schéma)`));
360	  for (const table of declared.filter((t) => !kept.includes(t))) {
361	    process.stdout.write(`${present.has(table) ? styleText('cyan', '~') : styleText('green', '+')} ${table}… `);
362	    const entries = await generate(ctx, table);
363	    sources = addTable(sources, entries);
364	    console.log(styleText('green', `✓ « ${entries.source.Name} », ${entries.optionSets.length} choix`));
365	  }
366	  writeSources(msapr, sources);
367	}
368	
369	// Écrit settings.yaml dans le .msapr, et l'affichage dans les Tags du meta.xml de la solution ; affiche les réglages changés
370	function syncSettings(project, dir) {
371	  const declared = declaredSettings(dir);
372	  if (!declared) return;
373	  const msapr = msaprOf(dir);
374	  const changes = applySettings(msapr, declared);
375	  for (const c of changes) console.log(`${styleText('cyan', '~')} ${c.section}.${c.name} : ${JSON.stringify(c.from)} → ${JSON.stringify(c.to)}`);
376	  if (!changes.length) console.log(styleText('gray', `${SETTINGS} : réglages à jour`));
377	  const meta = join(solutionSrc(project), 'CanvasApps', `${basename(dir)}.meta.xml`);
378	  const updated = existsSync(meta) && updateTags(readFileSync(meta, 'utf8'), readProperties(msapr));
379	  if (updated) {
380	    writeFileSync(meta, updated);
381	    console.log(`${styleText('cyan', '~')} ${relative(project.root, meta)} : Tags d'affichage`);
382	  }
383	}
384	
385	async function sync(project, names, options) {
386	  const managed = (d) => existsSync(join(d, DECLARATION)) || existsSync(join(d, SETTINGS));
387	  const dirs = names.length ? names.map((n) => appDir(project, n)) : appDirs(project).filter(managed);
388	  if (!dirs.length) throw new Error(`Aucune app avec ${DECLARATION} ou ${SETTINGS} : \`pp apps add-table <App> <table…>\` crée le premier.`);
389	  for (const dir of dirs) {
390	    if (!managed(dir)) throw new Error(`${relative(project.root, dir)} : ni ${DECLARATION} ni ${SETTINGS}`);
391	  }
392	  const ctx = session(project);
393	  for (const dir of dirs) {
394	    if (existsSync(join(dir, DECLARATION))) await syncApp(project, ctx, dir, options);
395	    else console.log(styleText('bold', `\n${relative(project.root, dir)}`));
396	    syncSettings(project, dir);
397	  }
398	  console.log(styleText('green', '\n.msapr à jour.') + ' `pp pack` ou `pp push` pour les envoyer.');
399	}
400	
401	// Ajoute des tables à datasources.yaml (créé au besoin avec les tables déjà dans l'app), puis synchronise l'app
402	async function addTables(project, [name, ...tables], options) {
403	  if (!name || !tables.length) throw new Error('Usage : pp apps add-table <App> <table…> (noms logiques)');
404	  const dir = appDir(project, name);
405	  const declared = declaredTables(dir) ?? tablesIn(readSources(msaprOf(dir))).map((t) => t.logicalName.toLowerCase());
406	  const added = tables.map((t) => t.toLowerCase()).filter((t) => !declared.includes(t));
407	  const ctx = session(project);
408	  const { catalog } = await ctx();
409	  for (const table of added) if (!catalog.has(table)) throw new Error(`Table inconnue dans l'environnement : ${table}`);
410	  writeDeclaration(dir, [...declared, ...added]);
411	  console.log(styleText('gray', `${relative(project.root, join(dir, DECLARATION))} : ${added.length ? `${added.join(', ')} ajoutée(s)` : 'déjà à jour'}`));
412	  await syncApp(project, ctx, dir, options);
413	  console.log(styleText('green', '\nSources de données écrites dans le .msapr.') + ' `pp pack` ou `pp push` pour les envoyer.');
414	}
415	
416	// Après pp tables apply : régénère les tables modifiées dans les apps qui les utilisent (sinon pa-formulas valide contre un schéma périmé)
417	export async function refreshApps(project, tables) {
418	  const wanted = new Set(tables.map((t) => t.toLowerCase()));
419	  const targets = appDirs(project).flatMap((dir) => {
420	    try {
421	      const msapr = msaprOf(dir);
422	      const used = tablesIn(readSources(msapr)).map((t) => t.logicalName.toLowerCase()).filter((t) => wanted.has(t));
423	      return used.length ? [{ dir, msapr, used }] : [];
424	    } catch {
425	      return [];
426	    }
427	  });
428	  if (!targets.length) return;
429	  const ctx = session(project);
430	  for (const { dir, msapr, used } of targets) {
431	    let sources = readSources(msapr);
432	    for (const table of used) sources = addTable(sources, await generate(ctx, table));
433	    writeSources(msapr, sources);
434	    console.log(`${styleText('cyan', '~')} ${relative(project.root, dir)} : ${used.join(', ')} régénérée(s)`);
435	  }
436	}
437	
438	// Valeurs propres au format, d'après deux apps vides créées dans Studio (tablette : celles du modèle)
439	const FORMATS = {
440	  tablette: { width: 1366, height: 768, orientation: 'landscape', appType: 'DesktopOrTablet', formFactor: 'Tablet', minScreen: 320, breakpoints: '[600, 900, 1200]' },
441	  telephone: { width: 640, height: 1136, orientation: 'portrait', appType: 'Phone', formFactor: 'Phone', minScreen: 640, breakpoints: '[1200, 1800, 2400]' },
442	};
443	
444	// Nouvelle app vide d'après templates/apps/canvas/ : sources dans apps/<nom>/, déclaration et .msapp dans la solution du projet
445	async function create(project, [displayName], { format = 'tablette' }) {
446	  if (!displayName) throw new Error('Usage : pp apps new <Nom> [--format tablette|telephone]');
447	  const f = FORMATS[format];
448	  if (!f) throw new Error(`Format inconnu : ${format} (${Object.keys(FORMATS).join(' ou ')})`);
449	  const template = join(import.meta.dirname, '../../templates/apps/canvas');
450	  const src = solutionSrc(project);
451	  const solutionXml = join(src, 'Other', 'Solution.xml');
452	  const xml = readFileSync(solutionXml, 'utf8');
453	  const prefix = xml.match(/<CustomizationPrefix>([^<]+)</)?.[1];
454	  if (!prefix) throw new Error(`${relative(project.root, solutionXml)} : préfixe de l'éditeur introuvable`);
455	  const slug = displayName.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
456	  if (!slug) throw new Error(`Nom invalide : ${displayName}`);
457	  const taken = appDirs(project).map((d) => basename(d).toLowerCase()).filter((n) => n.startsWith(`${prefix}_${slug}_`));
458	  if (taken.length) throw new Error(`Une app ${displayName} existe déjà : apps/${taken[0]}`);
459	  const name = `${prefix}_${slug}_${randomBytes(3).toString('hex').slice(0, 5)}`;
460	
461	  // Sources : Src/*.pa.yaml et .msapr (nom, identifiant, format)
462	  const dir = join(project.paths.apps, name);
463	  cpSync(join(template, 'Src'), join(dir, 'Src'), { recursive: true });
464	  const msapr = join(dir, `${name}_DocumentUri.msapr`);
465	  copyFileSync(join(template, 'app.msapr'), msapr);
466	  const id = randomUUID();
467	  const properties = JSON.parse(readZipEntry(msapr, 'Properties.json'));
468	  Object.assign(properties, { Name: displayName, Id: id, FileID: id, DocumentLayoutWidth: f.width, DocumentLayoutHeight: f.height, DocumentLayoutOrientation: f.orientation, DocumentAppType: f.appType });
469	  writeZipEntry(msapr, 'Properties.json', Buffer.from(JSON.stringify(properties, null, 2)));
470	  const publish = JSON.parse(readZipEntry(msapr, 'PublishInfo.json'));
471	  writeZipEntry(msapr, 'PublishInfo.json', Buffer.from(JSON.stringify({ ...publish, AppName: displayName })));
472	  const app = JSON.parse(readZipEntry(msapr, 'Controls/1.json'));
473	  const rules = { MinScreenHeight: String(f.minScreen), MinScreenWidth: String(f.minScreen), SizeBreakpoints: f.breakpoints };
474	  for (const rule of app.TopParent.Rules) if (rule.Property in rules) rule.InvariantScript = rules[rule.Property];
475	  writeZipEntry(msapr, 'Controls/1.json', Buffer.from(JSON.stringify(app, null, 2)));
476	  // Réglages par défaut du modèle (settings.yaml), gardés dans l'app pour pp apps sync et pa-settings
477	  copyFileSync(join(template, SETTINGS), join(dir, SETTINGS));
478	  applySettings(msapr, declaredSettings(dir));
479	
480	  // Solution : déclaration, image, identités, composant racine, puis .msapp packé depuis les sources
481	  const apps = join(src, 'CanvasApps');
482	  mkdirSync(apps, { recursive: true });
483	  const meta = readFileSync(join(template, 'app.meta.xml'), 'utf8')
484	    .replaceAll('{{name}}', name)
485	    .replace('{{displayName}}', displayName.replace(/&/g, '&amp;').replace(/</g, '&lt;'))
486	    .replace('{{version}}', new Date().toISOString().replace(/\.\d+Z$/, 'Z'))
487	    .replace(/<Tags>(.*)<\/Tags>/, (_, tags) => `<Tags>${JSON.stringify({ ...JSON.parse(tags), primaryDeviceWidth: String(f.width), primaryDeviceHeight: String(f.height), primaryFormFactor: f.formFactor })}</Tags>`);
488	  writeFileSync(join(apps, `${name}.meta.xml`), meta);
489	  copyFileSync(join(template, 'BackgroundImageUri'), join(apps, `${name}_BackgroundImageUri`));
490	  const identities = { __Version: '0.1', App: randomUUID(), Test_7F478737223C4B69: randomUUID(), Host: randomUUID(), Screen1: randomUUID() };
491	  writeFileSync(join(apps, `${name}_AdditionalUris0_identity.json`), JSON.stringify(identities));
492	  const root = `<RootComponent type="300" schemaName="${name}" behavior="0" />`;
493	  writeFileSync(solutionXml, xml.replace(/(\s*)<\/RootComponents>/, (m, indent) => `${indent}  ${root}${m}`));
494	  await pac('canvas', 'pack', '--sources', dir, '--msapp', join(apps, `${name}_DocumentUri.msapp`), '--layout', 'SourceCode', '--overwrite');
495	
496	  console.log(styleText('green', `\nApp ${displayName} créée (${format}) : apps/${name}/`) + '\n`pp push`, puis ouvrir l\'app dans Studio, l\'enregistrer et la publier (exigence de pac pour une app packée depuis le YAML), puis `pp pull`.');
497	}
498	
499	export default async function apps(project, { args, yes, refresh, format }) {
500	  const [action = 'sync', ...rest] = args;
501	  if (action === 'sync') return sync(project, rest, { yes, refresh });
502	  if (action === 'add-table') return addTables(project, rest, { yes });
503	  if (action === 'new') return create(project, rest, { format });
504	  throw new Error(`Action inconnue : ${action} (sync, add-table ou new)`);
505	}
506	// Lanceur des validateurs : chaque sous-dossier validators/<id>/index.mjs exporte par défaut
507	//   { id, description, match(file) -> bool, run(files, ctx) -> Diagnostic[] }
508	// Diagnostic = { file, line, col?, severity: 'error' | 'warning', message, rule? }
509	// Sortie au format fichier:ligne:col: gravité: message [validateur/règle], cliquable dans Zed et lisible en CI.
510	import { readdirSync } from 'node:fs';
511	import { join, relative } from 'node:path';
512	import { pathToFileURL } from 'node:url';
513	import { styleText } from 'node:util';
514	import { walk } from '../core/fs.mjs';
515	
516	async function loadValidators() {
517	  const dirs = readdirSync(import.meta.dirname, { withFileTypes: true }).filter((e) => e.isDirectory());
518	  return Promise.all(dirs.map(async (d) => (await import(pathToFileURL(join(import.meta.dirname, d.name, 'index.mjs')))).default));
519	}
520	
521	function format(root, validator, d) {
522	  const pos = [relative(root, d.file), d.line ?? 1, d.col].filter((x) => x !== undefined).join(':');
523	  const rule = d.rule ? `${validator.id}/${d.rule}` : validator.id;
524	  const severity = d.severity === 'warning' ? styleText('yellow', 'warning') : styleText('red', 'error');
525	  return `${pos}: ${severity}: ${d.message} [${rule}]`;
526	}
527	
528	// scope : fichiers ou dossiers à vérifier (défaut : tout le projet). Renvoie le nombre d'erreurs.
529	export async function validate(project, scope = [project.root]) {
530	  const files = walk(...scope);
531	  let errors = 0;
532	  let warnings = 0;
533	
534	  for (const validator of await loadValidators()) {
535	    const targets = files.filter((f) => validator.match(f));
536	    if (!targets.length) continue;
537	    const diagnostics = await validator.run(targets, { project });
538	    for (const d of diagnostics) {
539	      console.error(format(project.root, validator, d));
540	      if (d.severity === 'warning') warnings++;
541	      else errors++;
542	    }
543	    console.log(styleText('gray', `${validator.id} : ${targets.length} fichier(s), ${diagnostics.length} problème(s)`));
544	  }
545	
546	  console.log(`${errors} erreur(s), ${warnings} avertissement(s).`);
547	  return errors;
548	}
549	// Réglages des canvas apps (msapp/Properties.json du .msapr) : avec apps/<App>/settings.yaml, chaque réglage déclaré doit
550	// avoir sa valeur dans le .msapr (sinon `pp apps sync`, ou Studio l'a changé : à reporter dans settings.yaml).
551	// Dépendances entre réglages refusées par Studio (moteur d'analyse). Disposition fixe alors que l'app a des conteneurs AutoLayout (mis à l'échelle au lieu de s'adapter).
552	import { readFileSync } from 'node:fs';
553	import { dirname, join } from 'node:path';
554	import { autoLayoutFiles, declaredSettings, dependencyErrors, readProperties, resolve, settingsDiff, SETTINGS } from '../../core/canvas-settings.mjs';
555	
556	// Ligne du réglage dans settings.yaml (1 si introuvable)
557	function lineOf(file, name) {
558	  const index = readFileSync(file, 'utf8').split(/\r?\n/).findIndex((l) => new RegExp(`^\\s+${name}\\s*:`).test(l));
559	  return index + 1 || 1;
560	}
561	
562	function diagnostics(msapr) {
563	  const dir = dirname(msapr);
564	  const file = join(dir, SETTINGS);
565	  let declared;
566	  try {
567	    declared = declaredSettings(dir);
568	  } catch (e) {
569	    return [{ file, line: 1, severity: 'error', rule: 'declaration', message: e.message }];
570	  }
571	  const properties = readProperties(msapr);
572	  const result = (declared ? settingsDiff(properties, declared) : []).map(({ section, name, from, to }) => ({
573	    file, line: lineOf(file, name), severity: 'error', rule: 'sync',
574	    message: `${section}.${name} : ${JSON.stringify(to)} déclaré, ${JSON.stringify(from)} dans le .msapr (\`pp apps sync\`, ou reporter dans ${SETTINGS} la valeur choisie dans Studio)`,
575	  }));
576	  for (const message of dependencyErrors(resolve(properties, declared ?? []))) {
577	    result.push({ file: declared ? file : msapr, line: declared ? lineOf(file, 'NewAnalysisEngine') : 1, severity: 'error', rule: 'dependency', message });
578	  }
579	  const containers = properties.DocumentLayoutScaleToFit ? autoLayoutFiles(dir) : [];
580	  if (containers.length) {
581	    result.push({
582	      file: declared ? file : msapr, line: declared ? lineOf(file, 'Layout') : 1, severity: 'warning', rule: 'layout',
583	      message: `disposition fixe (Display.Layout: Fixed) avec des conteneurs AutoLayout (${containers.join(', ')}) : l'app est mise à l'échelle au lieu de s'adapter à l'écran (Display.Layout: Responsive)`,
584	    });
585	  }
586	  return result;
587	}
588	
589	export default {
590	  id: 'pa-settings',
591	  description: 'Réglages des canvas apps : settings.yaml appliqué au .msapr, dépendances, disposition cohérente avec les conteneurs',
592	  match: (file) => /[\\/]apps[\\/][^\\/]+[\\/][^\\/]+\.msapr$/.test(file),
593	  run: (files) => files.flatMap(diagnostics),
594	};
595	// Validation d'un fichier YAML contre un schéma JSON compilé par Ajv, avec des diagnostics positionnés (validators/index.mjs)
596	import { readFileSync } from 'node:fs';
597	import { parseDocument, LineCounter } from 'yaml';
598	
599	export function parseYaml(file) {
600	  const lineCounter = new LineCounter();
601	  const doc = parseDocument(readFileSync(file, 'utf8'), { lineCounter, prettyErrors: false });
602	  return { doc, lineCounter };
603	}
604	
605	// Position (ligne) d'un chemin JSON (/a/0/b) dans le document YAML, pour des erreurs cliquables
606	export function lineOf(doc, lineCounter, instancePath) {
607	  const keys = instancePath.split('/').slice(1).map((k) => k.replace(/~1/g, '/').replace(/~0/g, '~'));
608	  // Remonte vers le parent le plus proche qui existe dans le YAML
609	  for (let n = keys.length; n >= 0; n--) {
610	    const node = n ? doc.getIn(keys.slice(0, n), true) : doc.contents;
611	    if (node?.range) return lineCounter.linePos(node.range[0]).line;
612	  }
613	  return 1;
614	}
615	
616	// Erreurs de syntaxe, sinon erreurs de schéma. Renvoie aussi le document pour des contrôles supplémentaires.
617	export function checkYaml(file, validate) {
618	  const { doc, lineCounter } = parseYaml(file);
619	
620	  if (doc.errors.length) {
621	    const diagnostics = doc.errors.map((e) => {
622	      const { line, col } = lineCounter.linePos(e.pos[0]);
623	      return { file, line, col, severity: 'error', rule: 'syntax', message: e.message.split('\n')[0] };
624	    });
625	    return { diagnostics };
626	  }
627	
628	  const data = doc.toJS() ?? {};
629	  if (validate(data)) return { diagnostics: [], doc, lineCounter, data };
630	  // Les échecs de if/then font doublon avec l'erreur précise qui les cause
631	  const diagnostics = validate.errors.filter((e) => e.keyword !== 'if').map((e) => {
632	    const extra = e.params?.additionalProperty ?? e.params?.unevaluatedProperty;
633	    return {
634	      file,
635	      line: lineOf(doc, lineCounter, e.instancePath),
636	      severity: 'error',
637	      rule: 'schema',
638	      message: e.keyword === 'false schema'
639	        ? `${e.instancePath} : propriété non autorisée ici`
640	        : `${e.instancePath || '/'} ${e.message}${extra ? ` (${extra})` : ''}`,
641	    };
642	  });
643	  return { diagnostics, doc, lineCounter };
644	}
645	
```

## User

[Request interrupted by user]

## User

?

## Assistant

Tu as interrompu pendant que je lisais le code. **Rien n'est encore modifié**, à part un nouveau fichier : `reference/apptests/studio-sample.json`, le format relevé.

Ta session est à **93 %** (remise à zéro à minuit). Le module complet ne tiendra pas dans les 7 % restants. Je te propose d'arrêter ici et de reprendre après minuit, dans une session fraîche (`/clear`) ouverte dans ce même worktree, branche `tests`.

**Où on en est :**
- **Conception validée**, avec un changement : `OnTestCaseStart`, `OnTestCaseComplete` et `OnTestSuiteComplete` vont dans `apps/<App>/tests/_app.yaml`, au niveau de l'app.
- **Format relevé** : `msapp/AppTests/2.json` dans le `.msapr`, conservé dans `reference/apptests/studio-sample.json`.
  - Les formules sont stockées avec des virgules, les descriptions telles que Studio les affiche.
  - Les GUID des suites et des cas sont ceux des play links, ils doivent rester stables.
  - Les noms internes des propriétés sont `OnTestStart`, `OnTestComplete` et `OnTestSuiteComplete`.
- **Code lu** : `core/zip.mjs`, `core/canvas-settings.mjs`, `cli/commands/apps.mjs`, `validators/pa-settings`. Le module suivra le même modèle.

**Reste à faire :**
1. Comprendre comment Studio attribue les `ControlUniqueId` et le nom du fichier `2.json`.
2. Écrire `core/canvas-tests.mjs` (passage YAML ↔ JSON).
3. Ajouter `pp apps tests pull` et brancher l'écriture des tests dans `pp apps sync`.
4. Écrire le validateur `pa-tests`.
5. Documenter dans `docs/canvas.md` et mettre la roadmap à jour.
6. Vérifier par un aller-retour dans Studio, avec une deuxième fiche Chrome.

Pour reprendre, dis simplement « reprends l'item 3 tests », depuis ce worktree.
