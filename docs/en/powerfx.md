# Power Fx formulas: validation and run

The `engine/fx/` engine (.NET, open source Power Fx interpreter) has two uses:

- **validation**: the `pa-formulas` validator checks the formulas of canvas apps (`apps/<App>/Src/*.pa.yaml`, and the tests `apps/<App>/tests/*.yaml`: [tests.md](tests.md)) without Studio: names, table columns, types expected by properties, action functions;
- **run**: `pp apps tests run` runs Test Studio tests locally ([Local run](#local-run)).

```
pp validate                                  # whole project
pp validate apps/MyApp/Src/Home.pa.yaml      # one file (the whole app is loaded)
```

```
apps/MyApp/Src/Home.pa.yaml:16:17: error: lblTitle.X: Name isn't valid. 'lblUnknown' isn't recognized. [pa-formulas/ErrInvalidName]
```

Requirement: .NET 10 runtime or later. The package ships the compiled engine (`engine/fx/dist/`, produced by `npm run build:engine`, run automatically before each pack) with the hash of its sources. If the sources no longer match (toolkit development), the engine is recompiled on the first call, with a message, which requires the .NET 10 SDK; two commands started together only compile once (`engine/fx/dist.lock` lock). `dotnet` is looked up in `DOTNET_ROOT`, the PATH, `%LOCALAPPDATA%\Microsoft\dotnet` then `~/.dotnet`. A call to the engine without response is stopped after 300 s (`PP_ENGINE_TIMEOUT`, in seconds). Without a runtime, or if the engine does not compile, the validator emits a single error (formulas not checked: pack and push blocked), without repeating it per app; the other validators run normally.

## Principle

Microsoft's open source engine (`Microsoft.PowerFx.Core`) provides the language: parser, type system, generic functions. What is specific to canvas apps belongs to Studio and is not published:

- controls and properties, `Self`, `Parent`, `ThisItem`;
- canvas functions (`Navigate`, `Notify`, `SubmitForm`, `Choices`, `User`…);
- context variables, collections, named formulas;
- Dataverse sources (display names, choices);
- canvas enums (`ScreenTransition`, `DisplayMode`…).

`engine/fx/` adds this layer to the engine. Its rules are aligned with the diagnostics of the Studio compiler, checked by comparison with `compile_canvas` (see [Maintenance](#maintenance)), including when Studio is more permissive than the open source engine.

## Architecture

```
*.pa.yaml + app.msapr ──► pa-formulas (Node) ──JSON──► engine/fx (.NET) ──JSON──► diagnostics
                          app model                      typing

+ tests/*.yaml ──► pp apps tests run ──JSON──► engine/fx (.NET) ──JSON──► report per case
                   model + suites               run
```

### App model (`validators/pa-formulas/model.mjs`)

The whole app is loaded, since a formula can reference the controls of other screens. Only the requested files are reported.

- **Elements** (App, screens, controls): type, parent, screen, readable properties and their type (`reference/controls/` catalog), formula text.
- **`ThisItem` scope**: enclosing gallery (rows of `Items`) or enclosing form (rows of `DataSource`); for the `Items` of a gallery, the one enclosing it.
- **Sources** (`app.msapr` → `References/DataSources.json`, written by Studio; format: [canvas.md](canvas.md#format-corecanvas-datasourcesmjs)):
  - Dataverse tables (`NativeCDSDataSourceInfo`): columns of the embedded metadata, Studio display names (`NativeCDSDataSourceInfoNameMapping`), lookups (navigation name), 1-N relationships, image and file columns;
  - choices (`OptionSetInfo`): name in formulas ("Status (Projects pp)"; global choice: its display name), values, Yes/No choices;
  - action connectors (`ServiceInfo`, Office 365 Users, custom connectors…): WADL description saved by Studio (`WadlMetadata`);
  - other sources (tabular connectors, Excel…) and themes (`ModernThemes.json`): known names, not typed.
- **Simulated connector responses**: `tests/connectors/*.yaml` ([tests.md](tests.md#simulated-connectors)).
- **Enums** of the control catalog.

### Typing (`engine/fx/`, `Microsoft.PowerFx.Core` 1.8.1)

1. Symbols: controls and screens (records of their properties), `App`, tables, signals (`Location`, `Connection`, `Host`…), enums, canvas functions, connector operations, user functions of `App.Formulas`.
2. Inference, in successive passes until stable:
   - `Set` → global variables;
   - `UpdateContext` and 3rd argument of `Navigate` → context variables of the screen;
   - `Collect`, `ClearCollect` → collections (union of columns);
   - `App.Formulas` → named formulas;
   - `Items`, `DataSource` → `ThisItem`, `Selected`, `SelectedItems`, `AllItems`, `LastSubmit`.
3. Check of each formula, with the type expected by the property.

en-US syntax (comma between arguments, like the exported `.pa.yaml`), messages in the chosen language (`PP_LANG`).

### Language version: Power Fx 1.0

The engine applies the rules of **Power Fx 1.0** (`Features.PowerFxV1`, `engine/fx/AppChecker.cs`): stricter typing, handling of blank values and conversions between records and tables of the stabilized version of the language. Canvas apps, on the other hand, run by default in compatibility mode (earlier rules): Power Fx 1.0 is an app setting, the `powerfxv1` flag of `AppPreviewFlagsMap`, without a label in the Studio Settings screen (refused in `settings.yaml`, see below).

The validator follows the app's flag (read from the `.msapr`): in compatibility mode, a comparison of simple values of different types (`1 = "1"`, `true = 1`, date and text, color and text) is a warning, as in Studio; in Power Fx 1.0, an error. Compared with `compile_canvas` on 34 sensitive formulas (blank values, record/table conversions, comparisons) in compatibility mode: same results. Power Fx 1.0 is not offered by Studio (no setting in Settings → Updates), and the two test apps switched to `powerfxv1` through the `.msapr` no longer opened correctly in Studio: `settings.yaml` therefore refuses `Flags.powerfxv1: true`, and apps stay in compatibility mode, the one the validator reproduces.

### Positions

Each formula line is found in the YAML source (plain scalar or `|-` block): line and column point to the error.

### Files

| File | Role |
|---|---|
| `validators/pa-formulas/index.mjs` | Validator: grouping per app, engine call, positions |
| `validators/pa-formulas/model.mjs` | App model (YAML, catalog, `app.msapr`) |
| `validators/pa-formulas/test.mjs` | Regression test |
| `engine/fx/index.mjs` | dotnet lookup, compilation if the sources changed (`engine/fx/dist`), call (`checkApps`, `runTests`) |
| `engine/fx/AppChecker.cs` | Symbols, inference, check, error filtering; inferred types reused by the runtime |
| `engine/fx/CanvasEngine.cs` | `Self`/`Parent`, `Filter` with several conditions (typing) |
| `engine/fx/CanvasLibrary.cs` | Canvas functions (signatures, call delegated to the `ICanvasHost` host), canvas enums, signals |
| `engine/fx/Connectors.cs` | WADL of a connector → typed operations (functions in the connector's namespace) |
| `engine/fx/ConnectorData.cs` | Simulated responses (`tests/connectors`): reading, check against the WADL |
| `engine/fx/Types.cs` | Catalog types and Dataverse columns → Power Fx types |
| `engine/fx/Model.cs` | Format of the exchanged JSON: app, tests |
| `engine/fx/Runtime.cs` | Run: state, formula evaluation, canvas functions with side effects |
| `engine/fx/RuntimeControls.cs` | Run: input and selection controls, galleries, forms |
| `engine/fx/RuntimeConnectors.cs` | Run: call of an operation, simulated response |
| `engine/fx/TestRunner.cs` | Running suites and cases, report |
| `engine/fx/I18n.cs` | Engine messages in the chosen language (`i18n/en.json` catalog) |
| `engine/fx/runtime-test.mjs` | Runtime test (`engine/fx/fixtures/apps/Runtime` app) |

## Rules

### Reported errors

- Unknown name: control, screen, variable, column, enum or choice value.
- Row column without `ThisItem.` in a gallery (`Title` instead of `ThisItem.Title`).
- Type incompatible with the property: text in Color, table in Number, record in Text…
- Action function (`Navigate`, `Set`, `Patch`…) outside an action property (`On…`).
- Variable assigned by `Set` with incompatible types (number then text).
- `Collect` of incompatible types in the same collection.
- `Patch`: nonexistent column, value of the wrong type (text in a Currency column or a choice).
- First argument neither control nor screen for `Navigate`, `Reset`, `SetFocus`, `Select` and the form functions; numeric or boolean transition in `Navigate`.
- Arguments of canvas functions: control, record, table or simple value expected depending on the position (`Notify(lblX)`, `UpdateContext("x")`, `Defaults(5)`, `SaveData("x", "n")`). Signatures in `CanvasLibrary.Functions`.
- `Reset` of a control that cannot be reset (button, label, icon, image, form, container…). Accepted controls found by `compile_canvas` on the 113 controls of the catalog (`AppChecker.ResettableControls`); components and controls outside the catalog not reported.
- Local components (`ComponentDefinitions`): unknown property of an instance or of the definition (`card1.Missing`, `cmpCard.Unknown`), type of Input/Output properties (`DataType`). Functions (`OutputFunction`, `InputFunction`, `Action`, `Event`): number of arguments (all required, even with `Default`), argument types (Studio conversions: Text and Boolean accepted for Number, record refused), return type, body checked with its parameters in scope (in the definition for `OutputFunction` and `Action`, on the instance for `InputFunction` and `Event`). Action and event: call reserved for action properties. Input function and event: callable only from the component (`cmpCard.Compute(1)`), action only from the app (`card1.Save("a")`); elsewhere, unknown function (Studio: "only accessible from a component"). Compared with `compile_canvas`: same errors; Studio reports an error of the body on the definition and on each instance, we report it once.
- Access to a field of a lookup to a table missing from the app (`Customer` → account) or polymorphic (`Owner`).
- Unknown column at the end of a chain of lookups and relationships (`ThisItem.Project.Customer.Unknown`), up to 4 levels.
- 1-N relationship used as a simple value (table in a Text property).
- Record passed where a table is expected (`CountRows({a:1})`).
- Call of a connector missing from the app.
- Action connectors, from their WADL: unknown operation, required arguments (in WADL order), options of the last record argument (unknown field or wrong type), unknown field of the response, write operation (method other than GET) outside an action property.
- Simulated responses (`tests/connectors/*.yaml`): connector missing from the app, unknown operation or parameter, unknown field or wrong type in `Response` ([tests.md](tests.md#simulated-connectors)).
- Errors in the named formulas of `App.Formulas`.
- User functions: call with wrong arguments, error in the body (parameters in scope), body incompatible with the return type. Imperative functions (`Name(): Void = { … }`) checked like action properties.
- User types (`Person := Type({Name: Text})`): unknown field, incompatible record.

### Accepted, as in Studio

- Coercions: text, boolean or date in a Number property, number in Text, choice in Text.
- Value of another enum in an enum property (`Align: =DisplayMode.Edit`).
- Successive `Set` of a variable with records with different fields (union of fields).
- Extra columns in `Collect`.
- `Filter` with several conditions; table columns in scope in `RemoveIf` and `UpdateIf`.
- `Patch(T, ThisItem, …)` in a gallery (the row carries `IsSelected`, missing from the table).
- Simple values among themselves in the arguments of canvas functions (`Notify(123)`, `Launch(1)`): only records and tables are refused there.
- Yes/No choice used as a boolean (`Visible: =ThisItem.Active`, `Filter(T, Active)`, `Patch(…, {Active: true})`) or compared with its value (`'Active (Projects pp)'.'Active (yes)'`).
- Choice compared with a text (`Status = "Active"`; warning in Studio, not reported here).
- `Table.Column`.
- Logical name of a column (`ThisItem.pptst_name`).
- `Errors(T)`: table of `Record` (row of `T`), `Column`, `Message`, `Error` (`ErrorKind`); `DataSourceInfo(T, DataSourceInfo.MaxLength, Column)`: column by its name (Studio syntax since 3.24042), result type depending on the information.
- Comparison of controls or screens (`App.ActiveScreen = Screen1`, `lbl1 <> lbl2`); literal records refused, as in Studio.
- `App.ActiveScreen`: properties of a screen and `Name`.

### Not reported

An error that touches an unmodeled element is not reported, to avoid false positives:

- untyped field (records and tables of the catalog without structure);
- non-Dataverse source (tabular connector, Excel…), connector operation with a binary body (`UpdateMyPhoto`), connector without WADL;
- component of a library missing from `libraries/`, untyped part of a component (see Limits), control outside the catalog;
- variable whose type could not be inferred;
- gallery row whose `Items` could not be typed.

Also removed: engine warnings, errors cascading from another error, and "invalid arguments" when the argument's error is reported.

### Differences with Studio

- `Set` conflict: Studio reports the first `Set`, this validator the `Set` that contradicts the inferred type.
- `Patch` with several wrong columns: only the first one is reported.
- The column of an error can differ from Studio's; the formula is the same.

## Limits

- Arguments of canvas functions: nature checked (control, record, table, simple value), not the precise type. `GroupBy` and `Ungroup` not typed.
- Lookups and relationships: 4 levels. Types are built in advance (the engine's lazy types make `Patch` loop); beyond that, unknown field wrongly reported.
- Local and library components (definitions read from `libraries/<Lib>/`): Input/Output properties typed (Text, Number, Boolean, DateAndTime, Color, Currency, Image; the others not typed). Access to the app from a component (`AccessAppScope`) not checked.
- PCF components not typed.
- Non-Dataverse sources not typed.
- A table is only known if it is in the app's `.msapr`. Its columns are those saved when the source was added or at the last refresh in Studio.
- Delegation not analyzed.

## Local run

`pp apps tests run` ([tests.md](tests.md)) runs Test Studio tests on the Power Fx interpreter (`Microsoft.PowerFx.Interpreter`), from the app's sources. No publishing, browser or network. `Runtime.cs` provides what Studio adds to the engine to run: the app state, the controls, the canvas functions.

### Input and output

`validators/pa-formulas/model.mjs` builds the app model with `AppModel.load(folder, { runtime: true })`: on top of validation, the catalog's default formulas (`Defaults`, properties without a formula) and the screen order of `_EditorState.pa.yaml` (`Screens`). An invalid `pa.yaml` stops the run (file and line), instead of being ignored as in validation. `runTests({ app, properties, suites, data })` (data: `testData` of `core/canvas-test-data.mjs`) sends everything to the engine (`{ tests }` on stdin, format in `Model.cs`) and receives `{ suites }`: per case, `status` (`passed`, `failed`, `skipped`), the faulty step, the message, the `Trace` and `Notify` calls; per suite, `error` if `OnTestSuiteComplete` fails (exit code 1). An error of `OnTestCaseComplete` makes the case fail.

### Principle

- **Types**: those of `AppChecker` (`InferTypes`: variables, collections, screen context, named formulas, `Items`), with the same rules as validation.
- **Engine**: standard `Engine`, not `CanvasEngine` (its multi-condition `Filter` only does typing). Canvas functions are `IFunctionInvoker`s that call the `ICanvasHost` service of the `RuntimeConfig` (`Runtime`), `Trace` goes through `ITracer`.
- **Rewriting** before binding: `Self` and `Parent` become the name of the control, the target of `SetProperty(Ctrl.Prop, v)` a text, `Set(v, x)` a `__Set("v", x)` (runtime function: record completed with the fields of the variable's type, union of its `Set` as in Studio, missing fields empty), `Filter(T, c1, c2)` a `Filter(T, (c1) && (c2))`.
- **Evaluation**: formula bound once (key: screen, element, mode, expected type, locals, text), evaluator cached, depth limited to 64. The named formulas of `App.Formulas` are recomputed before each top-level evaluation. Error messages in the chosen language.
- **State** (`Reset` at each case): variables, collections, in-memory tables with the test data ([tests.md](tests.md#test-data), `core/canvas-test-data.mjs` then `RuntimeData.cs`: typed rows; lookups and relationships read from the current state of the related table, brought back to the requested type field by field); context of each screen; entered values (`SetProperty`, per control, property and gallery row); gallery selections; form state.
- **Controls**: each control, screen and `App` is a `RecordValue` whose fields are evaluated on each read (no recalculation in advance: useless without rendering). Resolution order of a property: computed (gallery, form, list) → entered value → formula → input that initializes it → catalog default → blank. Value converted to the type of the property, like Studio (`Text: =aNumber` → text).
- **Locals** of a formula: `ThisItem` (gallery row, form record), `TestCaseResult` and `TestSuiteResult`, bound as a symbol table specific to the formula.

### Supported

- **Input**: `SetProperty`, then `OnChange` (`OnCheck` / `OnUncheck` for a boolean). The output of a control (`TextInput.Text`, `Toggle.Value`, `Checkbox.Checked`, `DatePicker.SelectedDate`…, classic and modern; `Inputs` table) is the entered value, otherwise its input (`Default`, `DefaultDate`). `Reset` clears the entry.
- **Lists** (`DropDown`, `ComboBox`, `Radio`, `ListBox`, modern, `TabList`; `Selections` table): `Selected` and `SelectedItems` from `Items` and the default input (`Default`, `DefaultSelectedItems`), first row for a dropdown; `SetProperty(dd.Selected, {…})`.
- **Galleries**: `ThisItem` (with `IsSelected` if the formula uses it), `Selected` (chosen, otherwise `Default`, otherwise first row), `AllItems`, `AllItemsCount`. `Select(gallery, row, control?)` selects the row and runs the `OnSelect` of the control in this row. A control read outside its row is the one of the selected row. Nested galleries: the `Items` of the inner one see the `ThisItem` of the outer one (typing checked by `compile_canvas`), and the selection and entries of the inner one are specific to each outer row.
- **Components** (`RuntimeComponents.cs`): a formula of the definition is evaluated for the current instance, which the definition's name (`cmpX.Prop`) refers to. Input: formula of the instance, otherwise `Default` of the definition. Output, `OutputFunction` and `Action`: body in the definition. `InputFunction` and `Event`: body on the instance, otherwise `Default`. Parameters in scope, entries of inner controls specific to each instance. `Reset(instance)` clears these entries and runs `OnReset`. Independent instances (output computed from the input of its instance, checked in Power Apps). Library component: run like a local component, from the sources of `libraries/<Lib>/Src/Components/` (an unpublished change is therefore taken into account); library missing from the project: opaque instance.
- **`App.ActiveScreen`**: current screen (`Name`: its name); a comparison of controls or screens is rewritten on their names.
- **Timers** (`RuntimeTimers.cs`), on a virtual clock in ms: time only moves forward after each test step, up to the next deadline of the timers of the current screen. A timer starts (`OnTimerStart`) when its screen is displayed with `AutoStart` or `Start` true, or when `Start` becomes true; its deadline is its start plus `Duration`. At the deadline: `OnTimerEnd`, then restart if it is in `Repeat`. `Value`: time elapsed since the start, read at each time step; kept at the end of a cycle (`Duration`), and seen by `OnTimerStart` at the next restart (0 the first time). `Start` set to false freezes `Value`, and the next start resumes where the timer stopped. `Reset` stops it and sets `Value` back to 0. Behaviors checked in Power Apps. Timers of other screens paused.
- **Dataverse tables**: a row is found by its primary key (`Patch`, `Remove`, `SubmitForm`), otherwise by its simple value fields; key generated on insert. `Patch` of a record without a key (`Patch(T, Defaults(T), {…})`): row added. `Patch` of a row that cannot be found (deleted, made-up key, record without a key that matches no row): insert without error, with the record's key if it has one (Dataverse upsert, checked in Power Apps); in a collection, only the changes are added (checked in Power Apps). `Remove` of a row that cannot be found: `ErrorKind.NotFound` error, Studio message ("Network error when using Remove function: The specified record was not found. Server Response: [T] Entity '…' With Id = … Does Not Exist", logical name of the entity). Writing (`Patch`, `Collect`) a text longer than the maximum length of the column is rejected, as by Dataverse (`ErrorKind.ConstraintViolated`).
- **Forms**: `ThisItem` of the cards (`Item`, blank in New mode), `Mode`, `Updates` (`Update` of each card, by `DataField`), `Unsaved`, `LastSubmit`, `Error`, `ErrorKind`. Validation: a card is invalid if it is `Required` and its `Update` is blank; the column's constraints do not make the card invalid: in Studio, the input field truncates a text that is too long; in the runtime, a text longer than the maximum length, entered by `SetProperty`, is rejected at `SubmitForm` (`OnFailure`, `ErrorKind.Sync`; not checked in Studio); `Valid` of the form if all its cards are. `SubmitForm`: invalid form, nothing is written, `Error` and `ErrorKind.Validation` set, then `OnFailure` (checked in Power Apps); otherwise `Patch` in Edit mode, `Collect` in New mode, then `OnSuccess` or `OnFailure` (`ErrorKind.Sync`); the form switches to Edit on the submitted record. No effect in View mode. `NewForm`, `EditForm`, `ViewForm`, `ResetForm`.
- **Canvas functions**: `Set`, `UpdateContext`, `Navigate` (context, `OnHidden` / `OnVisible`), `Back`, `Select`, `Reset`, `Notify`, `Assert`, `SetProperty`, `Trace`, `Collect`, `ClearCollect`, `Patch`, `Remove`, `Filter`…. In `RuntimeFunctions.cs`:
  - `User()` and `Param(name)`: from `tests/_runtime.yaml` ([tests.md](tests.md#settings)), fake user by default;
  - `Launch`: noted in the report (`launches` of the case);
  - `SaveData`, `LoadData` (rows added to the collection; error if nothing is saved under this name, unless 3rd argument true), `ClearData`: in-memory storage, emptied at each case;
  - `Errors(source, record?)`: errors of the last failed write on a Dataverse table (`Patch`, `Collect` rewritten as `__Track("T", …)`, non-strict function that receives the error, or `SubmitForm`): `Message`, `Error`, `Column` (logical name of the rejected column); empty table after a successful write, and always on a collection. The `Remove` of a row that cannot be found is not there: its error only goes back to the caller. `Revert` clears them. Behaviors checked in Power Apps;
  - `Choices(Table.Column)`: values of the choice (rewritten as `ShowColumns`, `Table.Column` being refused by the engine);
  - `Defaults(T)`: record shaped like `T`, with the column's default value from the `.msapr` (`DefaultValue` of a boolean or Yes/No, `DefaultFormValue` of a choice; not checked in Studio), blank otherwise; key generated on insert;
  - `DataSourceInfo(T, info, Column)`: `DisplayName`, `Required`, `MaxLength`, `MinValue`, `MaxValue` from the metadata of the `.msapr`; permissions always true.

- **Action connectors** (`RuntimeConnectors.cs`): simulated responses of `tests/connectors` ([tests.md](tests.md#simulated-connectors)). Response read according to the operation's type (record, table, array of values as a single-column `Value` table, untyped object): missing fields empty. Operation without response: `true`. Call not simulated or `Error` case: `ErrorKind.Network` error with its message.

  No effect: `Copy`, `Download`, `Print`, `Exit`, `SetFocus`, `RequestHide`, `Concurrent`. The other canvas functions give a "not supported by the runtime" error.

### Limits of the local run

- Components of a library missing from `libraries/`, tabular connectors, real connector calls, live Dataverse.
- Dataverse constraints: only the maximum length of a text is checked on write (not `Required`, `MinValue`, `MaxValue`). `Message` of a write error specific to the runtime, not the server's.
- Recalculation on read: no change notification (needed for rendering: `RecalcEngine`).
- A formula that depends on an unsupported element makes the case fail with its error.

## Maintenance

### Regression test

```
node validators/pa-formulas/test.mjs [-v]
```

Test app: `validators/pa-formulas/fixtures/apps/Test`. Each line marked `attendu` (`#` comment in YAML, `//` in Power Fx) must carry at least one error, the others none. The `.msapr` is that of a real app with three Dataverse tables (`Projets pp`, `Tâches pp`, `Contacts`). `fixtures` folders are excluded from `pp validate`.

Runtime: `node engine/fx/runtime-test.mjs`, on the `engine/fx/fixtures/apps/Runtime` app (sources and `tests/*.yaml`, without `.msapr`: tables as collections; library: `engine/fx/fixtures/libraries/lib_LibTest`). Cases whose name ends with `(échec)` must fail, the others pass. Connectors: `engine/fx/fixtures/apps/Connecteurs` app (Office 365 Users, `tests/connectors`); validation: `node scripts/pa-formulas-connectors-test.mjs`.

### Check against Studio

Any added rule is checked with `compile_canvas` (`canvas-authoring` MCP, app open in Studio with coauthoring):

1. write the test formulas in an `apps/<Name>/Src` folder (`App.pa.yaml` and screens), with the app's `.msapr` next to it;
2. run `compile_canvas` on `Src` and `pa-formulas` on the same files;
3. compare the errors, property by property.

`compile_canvas` writes into the coauthoring session, even on error: only use a test app.

### Engine version upgrade

`Krafs.Publicizer` gives access, at compile time, to internal members of `Microsoft.PowerFx.Core` (`TexlFunction`, `DType`, binder, `InMemoryTableValue`), needed for canvas functions, `Self`/`Parent`, `Filter` and runtime tables, and of `Microsoft.PowerFx.Interpreter` (`LambdaFormulaValue`, for `DataSourceInfo`). The DLLs stay those from NuGet (MIT license), but these members are not a stable API. After a package update, check `CanvasEngine.cs` (derived from `FilterFunction`), `CanvasLibrary.cs`, `Types.cs`, `RuntimeData.cs` (`KeyedTable`) and `RuntimeFunctions.cs`, then first run the smoke test (`engine/fx/smoke-test.mjs`, quick canary of typing and runtime), and the regression tests (`validators/pa-formulas/test.mjs`, `engine/fx/runtime-test.mjs`) — all through `npm test`.

### Notes

- The control catalog types `On…` properties as Boolean: action properties are recognized by their name.
- In pa.yaml, `: ` is forbidden in a plain scalar (`=UpdateContext({a: 1})`): use a `|-` block whose first line starts with `=`.
