# Power Fx formulas: validation and execution

The `engine/fx/` engine (.NET) has two uses:

- **validation**: the `pa-formulas` validator checks canvas app formulas (`apps/<App>/Src/*.pa.yaml`, and tests `apps/<App>/tests/*.yaml`: [tests.md](tests.md)) without Studio: names, table columns, types expected by properties, action functions;
- **execution**: `pp apps tests run` plays Test Studio tests locally ([Local run](#local-run)).

```
pp validate                                   # the whole project
pp validate apps/MonApp/Src/Accueil.pa.yaml   # one file (the whole app is loaded)
```

```
apps/MonApp/Src/Accueil.pa.yaml:16:17: error: lblTitre.X : The name is not valid. "lblInconnu" is not recognized. [pa-formulas/ErrInvalidName]
```

Prerequisite: .NET runtime 10 or newer. The package ships the compiled engine (`engine/fx/dist/`, produced by `npm run build:engine`, run automatically before each pack) with the fingerprint of its sources. If the sources no longer match (toolkit development), the engine is recompiled on first call, with a message, which requires the .NET 10 SDK; two commands started together compile once (`engine/fx/dist.lock` lock). `dotnet` is looked up in `DOTNET_ROOT`, PATH, `%LOCALAPPDATA%\Microsoft\dotnet` then `~/.dotnet`. A call to an unresponsive engine is stopped after 300 s (`PP_ENGINE_TIMEOUT`, in seconds). Without a runtime, or if the engine fails to compile, the validator emits a single error (formulas not checked: pack and push blocked), without repeating it per app; the other validators run normally.

## Principle

Canvas semantics — the app model, typing, functions, execution — live in the [Pp.Canvas](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas) library (Forgejo NuGet, `engine/fx/nuget.config`), built on the Power Fx fork `Pp.PowerFx` (`InternalsVisibleTo` opened to `PpFx`, no Publicizer). The toolkit is a **host** of the library: it computes nothing itself. What remains in `engine/fx/` is the reporting policy and the interface:

- **`AppChecker.cs`**: what counts as an error, severity, rule — noise filters (cascades, tolerances observed in Studio), own rules (`Reset`, `SetProperty`, test functions), positions relative to formulas;
- **`FormulaColumnChecker.cs`**: Dataverse formula columns, which do not concern an app;
- **`Program.cs` + `index.mjs`**: JSON host (stdin/stdout), .NET runtime lookup, `dist` compilation.

The library adds to the open-source engine everything Studio doesn't publish: controls and properties, `Self`/`Parent`/`ThisItem`, canvas functions, context variables, collections, named formulas, Dataverse sources, enums, connector WADLs. Its documentation: [Pp.Canvas modules](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/en/README.md) — [loading](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/en/loading.md), [typing](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/en/typing.md), [runtime](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/en/runtime.md). The toolkit's validation rules are aligned with Studio's compiler diagnostics ([Maintenance](#maintenance)), including where Studio is more permissive than the open-source engine.

## Architecture

```
apps/<App>/ ──► pa-formulas (Node) ──{ dir, rules }──► engine/fx (.NET) ──► diagnostics
                position scan        │                 AppLoader + AppTypes (lib)
                (Src/*.pa.yaml, tests)│                 + reporting policy (AppChecker)
                                      └── offsets relative to the formula text, turned into lines by the scan
```

- **The library loads the app from its folder** (`AppLoader.Load`: `Src/*.pa.yaml`, `.msapr`, `libraries/`): elements and properties typed from the embedded catalog, data sources, connectors and their WADLs, simulated responses, enums. The toolkit no longer builds a model.
- **`validators/pa-formulas/model.mjs` scans positions**: each formula found in the source files (plain scalar or `|-` block) becomes a rule `{ id, screen, owner, property }` — the id is opaque to the engine, which returns its diagnostics as offsets relative to the text; the scan turns them into `file:line:column`. Test formulas (`tests/*.yaml`, `_app.yaml`) carry their text: they live outside the app model, typed as scripts in its scope.
- **Typing and inference** (`AppTypes`, library): app symbols, variables (`Set`), context (`UpdateContext`, `Navigate`), collections (`Collect`), named formulas and gallery and form rows, in successive passes. The host binds each formula to its final symbols (`Bind`) then applies its own reporting rules.

### Language version: Power Fx 1.0

The library applies **Power Fx 1.0** rules (`Features.PowerFxV1`). Canvas apps run in compatibility mode by default: Power Fx 1.0 is an app setting, the `powerfxv1` flag of `AppPreviewFlagsMap` (rejected in `settings.yaml`, not offered by Studio). The scan reads the flag from the `.msapr` and passes it to the engine: in compatibility mode, comparing simple values of different types (`1 = "1"`, `true = 1`, date and text, color and text) is a warning, as in Studio; in Power Fx 1.0, an error.

## Rules

### Reported errors

- Unknown name: control, screen, variable, column, enum or choice value.
- Row column without `ThisItem.` in a gallery (`Title` instead of `ThisItem.Title`).
- Type incompatible with the property: text in Color, table in Number, record in Text… The expected type is applied for the catalog's six scalar types (Text, Number, Boolean, Color, DateTime, Date); enums, images, records and tables coerce at evaluation, as Studio does.
- Action function (`Navigate`, `Set`, `Patch`…) outside an action property (`On…`).
- Variable assigned by `Set` with incompatible types (number then text).
- `Collect` of incompatible types in the same collection.
- `Patch`: nonexistent column, value of the wrong type (text in a Currency column or a choice).
- First argument not a control nor a screen for `Navigate`, `Reset`, `SetFocus`, `Select` and form functions; numeric or boolean transition in `Navigate`.
- Canvas function arguments: control, record, table or simple value expected depending on position (`Notify(lblX)`, `UpdateContext("x")`, `Defaults(5)`, `SaveData("x", "n")`).
- `Reset` of a non-resettable control (button, label, icon, image, form, container…). Accepted controls observed by `compile_canvas` across the catalog's 113 controls (`AppChecker.ResettableControls`); components and off-catalog controls not reported.
- Local components (`ComponentDefinitions`): unknown property of an instance or of the definition (`carte1.Inexistant`, `cmpCarte.Inconnu`), Input/Output property types (`DataType`). Functions (`OutputFunction`, `InputFunction`, `Action`, `Event`): argument count (all required, even with `Default`), argument types (Studio conversions: Text and Boolean accepted for Number, record refused), return type, body checked with its parameters in scope (in the definition for `OutputFunction` and `Action`, on the instance for `InputFunction` and `Event`). Action and event: calls reserved to action properties. Input function and event: callable only from the component (`cmpCarte.Calculer(1)`), action only from the app (`carte1.Enregistrer("a")`); elsewhere, unknown function (Studio: "only accessible from a component"). Compared to `compile_canvas`: same errors; Studio reports a body error on the definition and on each instance, we report once.
- Access to a field of a lookup to a table absent from the app (`Client` → account) or polymorphic (`Owner`).
- Unknown column at the end of a chain of lookups and relationships (`ThisItem.Projet.Client.Inconnu`).
- 1-N relationship used as a simple value (table in a Text property).
- Record passed where a table is expected (`CountRows({a:1})`).
- Call of a connector absent from the app.
- Action connectors, from their WADL: unknown operation, required arguments (in WADL order), last record argument options (unknown or wrongly typed field), unknown response field, write operation outside an action property.
- Simulated responses (`tests/connectors/*.yaml`): the app is rejected as a whole, with a message listing each invalid entry — connector absent from the app, unknown operation or parameter, unknown or wrongly typed field in `Response` ([tests.md](tests.md#simulated-connectors)).
- Errors in `App.Formulas` named formulas.
- User functions: call with wrong arguments, error in the body (parameters in scope), body incompatible with the return type. Imperative functions (`Name(): Void = { … }`) checked as action properties.
- User types (`Personne := Type({Nom: Text})`): unknown field, incompatible record.

### Accepted, as in Studio

- Coercions: text, boolean or date in a Number property, number in Text, choice in Text.
- Value from another enum in an enum property (`Align: =DisplayMode.Edit`).
- Successive `Set` of a variable with records of different fields (union of fields).
- Extra columns in `Collect`.
- `Filter` with several conditions; table columns in scope in `RemoveIf` and `UpdateIf`.
- `Patch(T, ThisItem, …)` in a gallery, and `Patch(T, gallery.Selected, …)`: the row carries `IsSelected` and the template columns, absent from the table.
- Simple values among themselves in canvas function arguments (`Notify(123)`, `Launch(1)`): only records and tables are refused there.
- Yes/No choice used as a boolean (`Visible: =ThisItem.Actif`, `Filter(T, Actif)`, `Patch(…, {Actif: true})`) or compared to its value (`'Actif (Projets pp)'.'Actif (oui)'`).
- Choice compared to a text (`Statut = "Actif"`; a warning in Studio, not reported here).
- `Table.Column`.
- Logical name of a column (`ThisItem.pptst_nom`).
- `Errors(T)`: table of `Record` (row of `T`), `Column`, `Message`, `Error` (`ErrorKind`); `DataSourceInfo(T, DataSourceInfo.MaxLength, Column)`: column by name (Studio syntax since 3.24042), result type depending on the information.
- Comparison of controls or screens (`App.ActiveScreen = Ecran1`, `lbl1 <> lbl2`); literal records refused, as in Studio.
- `App.ActiveScreen`: properties of a screen and `Name`.

### Not reported

An error touching an unmodeled element is not reported, to avoid false positives:

- untyped field (catalog records and tables without structure);
- non-Dataverse source (tabular connector, Excel…), connector without a WADL;
- component of a library absent from `libraries/`, untyped part of a component (see Limits), off-catalog control;
- variable whose type could not be inferred;
- gallery row whose `Items` could not be typed.

Also removed: engine warnings, errors cascading from another error, and "invalid arguments" when the argument's error is reported. Formulas absorbed by the library's modeling (chart `Series1…9` columns, data-table column `Order`) are not reported separately: their modeled form is.

### Differences with Studio

- `Set` conflict: Studio reports the first `Set`, this validator the `Set` that contradicts the inferred type.
- `Patch` with several erroneous columns: only the first is reported.
- The column of an error may differ from Studio's; the formula is the same.

## Limits

- Canvas function arguments: nature checked (control, record, table, simple value), not the precise type. `GroupBy` and `Ungroup` untyped.
- Local and library components (definitions read in `libraries/<Lib>/`): Input/Output properties typed (Text, Number, Boolean, DateAndTime, Color, Currency, Image; others untyped). Access to the app from a component (`AccessAppScope`) not checked.
- PCF components untyped.
- Non-Dataverse sources untyped.
- A table is only known if it appears in the app's `.msapr`. Its columns are those recorded when the source was added or at the last refresh in Studio.
- Delegation not analyzed.

## Local run

`pp apps tests run` ([tests.md](tests.md)) plays Test Studio tests on the library runtime (`PpCanvas.Execution.Runtime`), from the app sources, without publishing, browser or network: a **headless** host — no real connectors, test data in memory (`tests/data`), on-demand evaluation, no recalculation loop. `RunContext.Empty` suffices: as soon as a host capability is missing (network, media, real timers), that is the full runtime's territory, [pp-runtimes](https://forgejo.gdelaunay.fr/gdelaunay/pp-runtimes).

The executed behavior (input, lists, galleries, components, timers, forms, Dataverse tables, canvas functions, simulated connectors) is the library's, documented in [runtime.md](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/en/runtime.md), [controls.md](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/en/controls.md) and [tables.md](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/en/tables.md). On the toolkit side, the JSON host `{ tests: { dir } }` entrusts the library with loading the app, the suites (`TestLoader`), the data and the simulated responses; it serializes the reports (`{ suites }`: per case `status` — `passed`, `failed`, `skipped` —, the failing step, the message, `Trace`, `Notify` and `Launch`; per suite, `error` if `OnTestSuiteComplete` errors, exit code 1). A `OnTestCaseComplete` error fails the case. `User()` and `Param(name)` settings are read from `tests/_runtime.yaml` ([tests.md](tests.md#settings)).

### Limits of the local run

- Tabular connectors, real connector calls, live Dataverse: outside the headless scope.
- Dataverse constraints: see the library's documentation; write errors are the memory store's, not the server's.
- A formula depending on an unhandled element fails the case with its error.

## Files

| File | Role |
|---|---|
| `validators/pa-formulas/index.mjs` | Validator: grouping per app, engine call, positions |
| `validators/pa-formulas/model.mjs` | Position scan: one rule per formula (`Rules`) |
| `validators/pa-formulas/test.mjs` | Regression test (`Test` app, reporting policy) |
| `engine/fx/index.mjs` | dotnet lookup, recompilation if sources changed (`engine/fx/dist`), calls (`checkApps`, `checkFormulaColumns`, `runTests`), catalog resolver (`catalogPath`) |
| `engine/fx/nuget.config` | Forgejo NuGet feed: `Pp.Canvas`, `Pp.PowerFx` fork |
| `engine/fx/AppChecker.cs` | Reporting policy: noise filters, own rules, severities |
| `engine/fx/FormulaColumnChecker.cs` | Dataverse formula columns (`tables/*.yaml`, [data.md](data.md)) |
| `engine/fx/Program.cs` | JSON host: `{ dir, rules }`, `{ apps }`, `{ formulaColumns }`, `{ tests }` |
| `engine/fx/Model.cs` | Exchanged JSON format: rules, diagnostics, formula columns |
| `engine/fx/I18n.cs` | Toolkit messages in the chosen language (catalog `i18n/en.json`) |
| `engine/fx/smoke-test.mjs` | Engine canary (minimal app laid down in a temp folder) |
| `engine/fx/runtime-test.mjs` | Suites run on three apps of the library corpus |
| `core/fixtures.mjs` | `Pp.Canvas.Fixtures` corpus: pinned package download, atomic cache (`fixturesDir`) |
| `scripts/sync-catalog.mjs` | Recopy `app-screen.json` from the pinned package (after a bump) |
| `scripts/catalog-sync-test.mjs` | Guard: `app-screen` copy in sync, `controls.json` present in dist/, 118 controls |

## Maintenance

### Regression test

```
node validators/pa-formulas/test.mjs [-v]
```

Test app: `validators/pa-formulas/fixtures/apps/Test`. Each line marked `attendu` (`#` comment in YAML, `//` in Power Fx) must carry at least one error, the others none. The `.msapr` is a real app's with three Dataverse tables (`Projets pp`, `Tâches pp`, `Contacts`). `fixtures` folders are excluded from `pp validate`.

Library corpus: fixtures are no longer duplicated here — the content package `Pp.Canvas.Fixtures` (same version as `Pp.Canvas`) is downloaded from the feed and unpacked into a cache (`core/fixtures.mjs`, `PP_FIXTURES_CACHE`). `node engine/fx/runtime-test.mjs` plays the suites of three corpus apps (`Runtime`, `Donnees`, `Connecteurs`): cases whose name ends with `(échec)` must fail, the others pass. `node scripts/pa-formulas-connectors-test.mjs` checks action connectors on the `Connecteurs` app. `node validators/pa-yaml-schema/test.mjs` locks the pa.yaml schema across the whole corpus (two named fixture deviations, locked). A formula case discovered on the toolkit side is added to the library's corpus, not here.

### Checking against Studio

Every added rule is verified with `compile_canvas` (`canvas-authoring` MCP, app open in Studio with co-authoring):

1. write the test formulas in an `apps/<Name>/Src` folder (`App.pa.yaml` and screens), with the app's `.msapr` alongside;
2. run `compile_canvas` on `Src` and `pa-formulas` on the same files;
3. compare the errors, property by property.

`compile_canvas` writes into the co-authoring session, even on error: only use a test app. The library's behavior observations (`support.md` docs) stand as reference when Studio is unreachable.

### Engine version bump

The toolkit references two feed packages: `Pp.Canvas` and, through it, the `Pp.PowerFx` fork whose internals are opened to `PpFx` by `InternalsVisibleTo` (no more `Krafs.Publicizer`: the fork agreements live in the fork, versioned). Versions are pinned in `engine/fx/PpFx.csproj`, `dotnet publish` embeds them in `engine/fx/dist`. After a bump: run `npm test` — `engine/fx/smoke-test.mjs` is the quick typing canary (it fails loudly if the library no longer behaves as expected), then the regression tests (`validators/pa-formulas/test.mjs`, `engine/fx/runtime-test.mjs`, `scripts/pa-formulas-connectors-test.mjs`).

### Notes

- Since the switch, `pa-controls` and `pa-qa` read `engine/fx/dist/reference/controls.json`: they depend on the package (shipped in the npm tarball; in a clone, on `dist/` — compiled on demand, SDK required, otherwise an explicit error). It is no longer a versioned file anyone can bump by hand.
- The control catalog is carried by the library: `controls.json` ships as package contentFiles, copied into `engine/fx/dist/` at build time — the Node validators (`pa-controls`, `pa-qa`) read it there (`catalogPath`) without touching the assembly. `app-screen.json`, embedded with no file path, remains a synchronized `reference/controls/` copy. `scripts/catalog-sync-test.mjs` (in `npm test`) checks both; after a version bump: `node scripts/sync-catalog.mjs`.
- In pa.yaml, `: ` is forbidden in a plain scalar (`=UpdateContext({a: 1})`): use a `|-` block whose first line starts with `=`.
