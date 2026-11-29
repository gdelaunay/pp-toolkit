# Test Studio tests

The UI tests of a canvas app are written in YAML in the toolkit, then injected into the app as [Test Studio](https://learn.microsoft.com/power-apps/maker/canvas-apps/test-studio) tests, playable from Power Apps Studio or a browser (play link). Test Engine (`pac test run`) is deprecated since April 2026 and is not used.

pa.yaml v3.0 forbids `AppTest`, `TestCase` and `TestSuite`: tests can only live in the `.msapr` (`msapp/AppTests/<id>.json`). The toolkit therefore declares them in YAML files of its own, next to the sources:

```
apps/<App>/
  tests/
    _app.yaml        global test properties (optional)
    <suite>.yaml     one test suite per file
```

## Format

One suite per file, following the Test Studio hierarchy: suite → case → steps (one Power Fx formula per step). Names taken from the Microsoft doc ([Working with Test Studio](https://learn.microsoft.com/power-apps/maker/canvas-apps/working-with-test-studio)):

```yaml
# apps/<App>/tests/send-kudos.yaml
Id: e89e005b-ba17-4de2-9088-679b2e189bc7   # GUID of the suite (play link); see "Identifiers"
Suite: Send kudos
Description: Check that a kudo is created   # optional
Cases:
  - Id: 71e1434a-17d8-4e2a-863e-ab613d93c381
    Name: Create a kudo
    Description: From the home screen       # optional
    Steps:
      - Description: Recipient               # optional
        Formula: SetProperty(txtTo.Text, "x@y.com")
      - Select(btnSend)                      # a step can be a formula alone
      - Assert(CountRows(Kudos) = before + 1, "one kudo created")
```

Schema: [reference/schemas/app-tests.schema.yaml](../../reference/schemas/app-tests.schema.yaml) (mapped to the files in Zed).

Global properties, in `_app.yaml` (names shown in Studio; all optional):

```yaml
# apps/<App>/tests/_app.yaml
OnTestCaseStart: Navigate(Home); Set(before, CountRows(Kudos))
OnTestCaseComplete: Trace("case done")
OnTestSuiteComplete: Trace("suite done")
```

Test-specific functions (doc: [Assert](https://learn.microsoft.com/power-platform/power-fx/reference/function-assert), [SetProperty](https://learn.microsoft.com/power-platform/power-fx/reference/function-setproperty), [Trace](https://learn.microsoft.com/power-platform/power-fx/reference/function-trace)): `Assert(expr, msg?)`, `SetProperty(Ctrl.Prop, value)` (control/property pairs set by Studio), `Select`, `Trace`. Results: `TestCaseResult` in `OnTestCaseComplete` only, `TestSuiteResult` in `OnTestSuiteComplete` only; `TestCaseInfo`, described by the doc for `OnTestCaseStart`, is recognized nowhere by Studio (nor in the steps). In YAML, a formula that contains `: ` or starts with `{` must be written as a `|-` block (or between quotes). Formulas in "invariant" Power Fx: English argument separator (comma), as in the `.pa.yaml` — Studio translates according to the locale for display.

## Commands

| Command | Effect |
|---|---|
| `pp apps tests pull <App>` | extracts the tests of the `.msapr` into `apps/<App>/tests/*.yaml` (tests created or changed in Studio) |
| `pp apps tests sync [App…]` | writes `tests/*.yaml` to the `.msapr` (default: all apps with a `tests/` folder) |
| `pp apps sync` | also syncs the tests, with the tables and settings |
| `pp apps tests run [App…]` | runs the tests locally, without publishing the app (see "Local run"); exit code 1 if a case fails |

Then `pp pack` / `pp push` as usual. **For the tests to be playable, the app must be published**: if Test Studio asks for it at the first "Play" ("You need to publish your test changes before playing it"), publish from Studio. Test Studio opens from the app in edit mode: Advanced tools → Open tests; the play link of a suite or case (Copy play link) is stable and usable in a browser or a pipeline. The player runs the tests without showing a result: only `OnTestCaseComplete` / `OnTestSuiteComplete` (`_app.yaml`) expose them, for example by saving them in a table. A case without steps cannot be played (Play and the link greyed out).

The `pa-tests` validator checks the schema of the YAML, the uniqueness of suite and case names and of GUIDs, and that the `.msapr` holds exactly the declared tests (`sync` error otherwise: `pp apps sync` or `pp apps tests pull`). An error blocks `pack`, `push` and `check`.

Formulas (steps and `_app.yaml`) are typed by `pa-formulas` like those of the screens ([powerfx.md](powerfx.md)): names of controls, variables and columns, argument types. In addition:

- `Assert` expects a boolean; `Assert` and `SetProperty` are refused outside tests;
- `SetProperty` expects a control property, among those of the [doc table](https://learn.microsoft.com/power-platform/power-fx/reference/function-setproperty) (`TextInput.Text`, `Toggle.Value`, `ComboBox.SelectedItems`…); property of a Label, of a screen or missing from the table refused, variable refused; controls outside the table (modern…) not checked. The value is not typed: Studio accepts a number in `TextInput.Text`;
- `TestCaseResult` (`Traces`: `Message`, `Timestamp`) and `TestSuiteResult`: fields of the doc, typed (identifiers and names as text, dates, `Success` boolean, `TestsPassed` / `TestsFailed` numbers), each in its own property; elsewhere, unknown name, like `TestCaseInfo`.

Rules and messages observed in Studio (Test Studio and editor).

## Local run

`pp apps tests run [App…]` runs the suites locally, without publishing the app, on the Pp.Canvas library runtime. How it works, supported functions and controls, limits: [powerfx.md](powerfx.md#local-run).

Per case: fresh app (`App.OnStart`, start screen), `OnTestCaseStart`, steps in order, `OnTestCaseComplete`; `OnTestSuiteComplete` after the last case of the suite. After each step, time moves forward to the next timer deadline ([controls.md of Pp.Canvas](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/en/controls.md)). A case fails at the first false `Assert` (its message) or at the first error (invalid formula, unsupported function); the following steps are not run. A case without steps is skipped. Exit code 1 if a case fails.

### Settings

`tests/_runtime.yaml`, specific to the local run (neither sent to the `.msapr` by `sync`, nor touched by `pull`):

```yaml
User:                        # User(); by default "Utilisateur de test", test@example.com
  FullName: Ana Test
  Email: ana@test.com
  EntraObjectId: 00000000-0000-0000-0000-000000000001
Params:                      # Param("mode"); missing parameter: empty
  mode: demo
```

### Test data

The app's Dataverse tables start from the rows of `tests/data/*.yaml` or `*.csv`, reloaded at the start of each case; without a file, they are empty. Format of [`pp data`](data.md) (one file per table, file name or `Table:`), read offline from the tables of the `.msapr`:

```yaml
# apps/<App>/tests/data/Projects.yaml
Table: Projects pp           # name of the source in the app, logical name or entity set name
Records:
  - Name: Alpha              # display name, logical name, or logical name without prefix (Code → pptst_code)
    Code: P1
    Status: Active           # choice: label or value; Yes/No: also true / false
    Tags: [A, C]             # multi-select choice (CSV: A;C)
    StartDate: 2026-11-01
```

```csv
pptst_title,pptst_project
Write,Alpha
```

- lookup: GUID of the target row (its primary key), value of its primary name, or `{ column: value }`; the target row must be in the test data;
- primary key: `Id` (YAML) or `<table>id` column, generated if missing; 1-N relationships (`Project.'Tasks pp'`) are derived from the lookups;
- image, file and untyped columns: not supported;
- a table, column or value that does not match the schema stops the run, with the file, the line and the column.

### Simulated connectors

The operations of action connectors (Office 365 Users, custom connectors…) return the responses of `tests/connectors/*.yaml`, one file per connector (files starting with `_` ignored). Neither sent to the `.msapr` by `sync`, nor touched by `pull`. Without a case for a call: error of the formula, with its arguments.

```yaml
# apps/<App>/tests/connectors/Office365Users.yaml
Connector: office365users            # name in the app or of the API; default: name of the file
Operations:
  MyProfileV2:                       # one case, or a list of cases
    Response:
      displayName: Alice Martin
      hireDate: 2024-03-01T08:00:00Z
      businessPhones: [01 02 03 04 05]
  UserProfileV2:
    - Args: { id: bob@contoso.com }  # parameters, required or optional; without Args: any call
      Response: { displayName: Bob Durand }
    - Error: User not found          # call refused: ErrorKind.Network error
  UpdateMyProfile: {}                # operation without response: true
```

- First case whose `Args` are all equal to the passed arguments.
- Checked against the connector's description in the `.msapr` (WADL) by `pa-formulas`, from `pp validate`, and when `pp apps tests run` starts: connector of the app, known operations and parameters, fields and types of `Response`; partial `Response` accepted (missing fields empty).

## Identifiers and stability

- **Suites and cases**: identified in the app by a GUID, which makes the play link (`__PATestSuiteId` / `__PATestCaseId`). `Id` in the YAML sets it; if missing, it is **derived from the name** (UUID v5 of the app Id and the name): same YAML on two machines = same links. Renaming a suite or case without an explicit `Id` changes its GUID; `pp apps sync` writes the derived `Id` in the file to freeze the link.
- **`ControlUniqueId`**: internal numbering of the controls of the `.msapr`. Those of existing tests are kept, new nodes continue from the last id of the `Controls/*.json`.
- **`AppTests/<id>.json` file**: `<id>` = `ControlUniqueId` of the root `AppTest` node (observed on a Studio app: `2.json`). Created at the first sync if the app has no tests.

## Format in the `.msapr` (observed)

Observed on an app created and published in Studio: `reference/apptests/studio-sample.json`. A single `msapp/AppTests/<id>.json` file, control tree:

```
AppTest   (Name "Test_7F478737223C4B69"; Rules: OnTestStart, OnTestComplete, OnTestSuiteComplete)
  └ TestSuite   (Name = GUID; Rules: DisplayName, Description — Power Fx literals)
      └ TestCase   (Name = GUID; Rules: DisplayName, Description, Step1…StepN, TestStepsMetadata)
```

- `TestStepsMetadata`: Power Fx literal holding a JSON `[{Description, Rule: "StepN", ScreenId: null}]` — the descriptions shown in the Test Studio grid. Studio copies the formula as description when it is left empty, in the editor's locale (`;` in French): `pp apps tests pull` does not bring these copies into the YAML, `pp apps sync` keeps them as long as the formula does not change and leaves empty the description of a new step without one. Studio shows it empty (the Action column shows the formula); the play pane then only shows the step number.
- The internal names of the global properties are `OnTestStart`, `OnTestComplete`, `OnTestSuiteComplete` (no property per suite: the Studio "Test" pane is global to the app, despite what the doc says).
- Studio writes the file with CRLF, without BOM, with its own `ControlPropertyState` order (reused for identical files).
- Round trip checked offline by `node scripts/canvas-tests-roundtrip.mjs`: pull → YAML → sync gives back a file identical to the sample; `node scripts/pa-tests-validator-test.mjs` covers the validator, `node scripts/pa-formulas-connectors-test.mjs` the connector check.

## Limits

- **Local run**: limited to what the runtime covers ([powerfx.md](powerfx.md#limits-of-the-local-run)); Studio and the play link remain the reference.
- Tests are not extracted as pa.yaml and do not appear in the `Src/` sources: everything goes through the `.msapr`.

Code: `core/canvas-tests.mjs` (YAML ↔ JSON), `cli/commands/apps.mjs` (commands), `validators/pa-tests/` (validator), `validators/pa-formulas/` (formulas, simulated responses), `engine/fx/` (local run: [powerfx.md](powerfx.md#local-run)).
