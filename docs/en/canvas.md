# Canvas apps

Canvas apps are developed locally in `apps/<App>/`: `.pa.yaml` sources, validation without Studio, adding Dataverse tables, then pack and push into the solution.

```
apps/<App>/
  Src/*.pa.yaml       screens, App, components (pa.yaml v3.0), unpacked by pp pull
  <App>.msapr         rest of the app: data sources, themes, resources (zip)
  datasources.yaml    Dataverse tables of the app (optional, see below)
  settings.yaml       app settings, Settings screen of Studio (optional, see below)
  tests/*.yaml        Test Studio tests (optional, docs/en/tests.md)
```

## Work cycle

1. `pp pull`: exports the solution and unpacks each `.msapp` into `apps/<App>/` (`pac canvas unpack`, SourceCode layout). `datasources.yaml`, `settings.yaml` and `tests/` are kept.
2. Edit the `.pa.yaml`, and if needed the app's tables (`pp apps add-table`), its settings (`settings.yaml`) or its tests (`tests/`, see [tests.md](tests.md)), then `pp apps sync`.
3. `pp validate`: validators below. `--file <file>` limits validation to the app that contains this file.
4. `pp pack` or `pp push`: validation, repack of the apps (`pac canvas pack`), then pack of the solution and, for `push`, import and publishing. A validation error blocks.
5. Open the modified app in Studio (required by pac for an app packed from YAML), save and publish it (the solution export takes the published version), then `pp pull`.

## New app

`pp apps new <Name> [--format tablette|telephone] [--template <name>]` creates an app from the template `templates/apps/<name>/` (default: `canvas`, empty app; a template has the same structure as this one) (the format sets size, orientation and breakpoints; settings: see [App settings](#app-settings)). Sources in `apps/<prefix>_<name>_<5 hex>/`, declaration and `.msapp` in the project's solution. Then, steps 4 and 5 of the cycle.

## Export outside a solution

`pp apps export <App> [--out <file.zip>]` writes the package produced by the "Export package" button of make.powerapps.com: `manifest.json` and `Microsoft.PowerApps/apps/<id>/` (`<id>.json`, `.msapp`, identities, image). It is imported with "Import canvas app", without a solution. The `.msapp` is repacked from the sources; the rest comes from the solution's `meta.xml` (default: `out/<App>.zip`). Code: `core/canvas-export.mjs`.

- As after `pp pack`, the imported app has to be opened and saved in Studio.
- The manifest's app resource key and the number of its folder form a pair that the service checks ("internal server error" otherwise) and computes in an unknown way: every package reuses a pair taken from a Studio export, which designates no app.
- Libraries are not exported: Microsoft does not accept in a package apps that depend on Dataverse (flows, connection references…), and an app that imports library components is flagged.
- Connections, custom connectors and Dataverse tables are not in the package: they must exist in the target environment ([Microsoft docs](https://learn.microsoft.com/power-apps/maker/canvas-apps/export-import-app)).

## Validators

| Validator | Files | Checks |
|---|---|---|
| `pa-yaml-schema` | `*.pa.yaml` | YAML syntax, official pa.yaml v3.0 schema (replaces `pac canvas validate`, removed) |
| `pa-controls` | `*.pa.yaml` | according to the Pp.Canvas package catalog (`engine/fx/dist/reference/controls.json`) and `reference/controls/app-screen.json` (App, screens): known control, `Variant` and `Layout`, unknown or read-only property, literal enum value, nesting. As warnings: property accepted by Studio but without effect (container, other variant) |
| `pa-qa` | `*.pa.yaml` | `QAChecks.md` warnings decidable on the YAML: layout (sizes, scrolling, FillPortions, galleries), accessibility (`AccessibleLabel`), contrast |
| `pa-formulas` | `Src/*.pa.yaml`, `tests/*.yaml`, `tests/connectors/*.yaml` | Power Fx typing of formulas: names, columns, choices, expected types, action functions, connector operations; simulated connector responses. `engine/fx/` engine (.NET 10 runtime). Doc: [powerfx.md](powerfx.md) |
| `pa-datasources` | `apps/<App>/*.msapr` | custom tables of the app described in `tables/*.yaml` (warning); tables of `datasources.yaml` present in the `.msapr` (error otherwise: `pp apps sync`) |
| `pa-settings` | `apps/<App>/*.msapr` | `settings.yaml` well formed, and its values present in the `.msapr` (error otherwise: `pp apps sync`); fixed layout with AutoLayout containers (warning) |
| `pa-libraries` | `apps/<App>/*.msapr` | components imported from a library of `libraries/`: app copy up to date with the published version (error otherwise: `pp apps sync`) |
| `pa-tests` | `apps/<App>/tests/*.yaml`, `apps/<App>/*.msapr` | test suite schema, unique names and GUIDs, `.msapr` in sync with the YAML ([tests.md](tests.md)) |

Diagnostics are displayed as `file:line:col: error: message [validator/rule]`, clickable in Zed. They were checked against the Studio compiler (`compile_canvas`, `canvas-authoring` MCP server, which requires an open Studio session). Known gaps: Limits section of [powerfx.md](powerfx.md).

### Corrected pa.yaml schema

`reference/schemas/pa.schema.yaml` is the schema published by Microsoft, with one correction: for custom component properties of type `InputFunction` and `OutputFunction`, the published schema requires `ReturnType`, whereas Studio requires `DataType` and refuses `ReturnType` ("The keyword 'DataType' is required", "The schema keyword 'ReturnType' is not known or allowed in this context", found by `compile_canvas`). `Action` and `Event` keep `ReturnType`, accepted by Studio. Studio also writes `DisplayName` and `Description` on each custom property, and `Description` and `Default` on each parameter: without them, `compile_canvas` fails on a new property ("An unexpected error occurred"). The corrected blocks are commented `pp-toolkit` in the schema; to carry over if the schema is replaced by a new version.

## Dataverse data sources

`apps/<App>/datasources.yaml` declares the app's tables. `pp apps sync` writes them to the `.msapr` (`References/DataSources.json`) as Studio would. `pa-formulas` sees them immediately, offline; `pp pack` / `pp push` send them. Studio accepts these entries and does not rewrite them on save (checked).

```yaml
# apps/<App>/datasources.yaml
Tables:
  - pptst_ppproject
  - contact
```

| Command | Effect |
|---|---|
| `pp apps add-table <App> <table…>` | adds the tables to `datasources.yaml` (created if needed with the tables already in the app), then syncs |
| `pp apps sync [App…] [--refresh]` | generates the declared tables missing from the app and writes the settings of `settings.yaml` (default: all apps that have either file); app tables missing from the file: removed after confirmation (`--yes`). Tables already present are not regenerated (offline if there is nothing to generate): `--refresh` rereads their schema from the environment |
| `pp tables push` | after publishing, regenerates the changed tables in the apps that use them |

`<App>` is the name of the folder in `apps/`, tables are referred to by their logical name.

### Format (`core/canvas-datasources.mjs`)

Taken from an app where Studio added three tables: `validators/pa-formulas/fixtures/apps/Test/Test.msapr`. Online golden test: `node scripts/canvas-datasources-online-test.mjs`. It compares the generated entries with the fixture, ignoring the order of relationships (varies on the server side) and the known drifts of the environment after a solution import.

- **`NativeCDSDataSourceInfo`**: `TableDefinition` holds the raw responses of the Web API **v9.0**, kept as text. The requests are those of Studio: table metadata, six choice types, views (`statecode eq 0`, types 0/1/2/64, without `queryapi`), default public view, forms.
- **`NativeCDSDataSourceInfoNameMapping`**: names usable in formulas.
  - Columns: derived columns (`AttributeOf`) are excluded, except the image. Unreadable columns and address identifiers are also excluded.
  - Lookups: navigation name. A polymorphic lookup (owner, customer) becomes `_<column>_value`.
  - 1-N and N-N relationships: label of the other table.
  - `{Attachments}` if the table has notes. Duplicate labels: suffixed "(clé)".
  - Excluded target tables: private tables and `activityparty`, `processstage`, `sla`, `slakpiinstance`, `socialactivity`, `socialprofile`.
- **`OptionSetInfo`**: one entry per choice, `Name` = name of the option set. A global choice shared by several tables has a single entry, with one reference per table.
- **`ViewInfo`**: suffix "(Affichages)", Studio label in French.

The `.msapr` is rewritten by `core/zip.mjs`, an in-house implementation without dependency (archive rewritten in memory, no zip64): only the `DataSources.json` entry changes, the others are copied as is. Its internal format is not documented by Microsoft: a Studio or `pac` update can change it.

## App settings

`apps/<App>/settings.yaml` sets settings of the Studio Settings screen. `pp apps sync` writes them to `msapp/Properties.json` of the `.msapr` (and `Header.json` for the analysis engine), and carries the display over to the `Tags` of the solution's `meta.xml`; only the listed settings are enforced, the others keep the app's value. `pa-settings` reports a `.msapr` value different from the file: after `pp pull`, it is a setting changed in Studio, to copy into `settings.yaml` or to overwrite with `pp apps sync`.

```yaml
# apps/<App>/settings.yaml
General:
  DataRowLimit: 2000          # Data row limit (1 to 2000)
  AppOnStart: true            # Enable App.OnStart property
Display:
  Layout: Responsive          # App layout: Responsive or Fixed
  Orientation: Portrait       # Portrait or Landscape
Updates:                      # Updates tab: value of the flag
  ModernControls: true        # Modern controls and themes
  DelayLoadScreens: true      # "Disable delayed load": Off in Studio = true
Flags:                        # flags missing from the screen, by their AppPreviewFlagsMap key
  powerfxv1: false
```

Full list (Studio labels, keys, defaults): [reference/app-settings.md](../../reference/app-settings.md) (in French).

- **Updates**: the value is that of the flag, not of the toggle. "Disable…" labels (Retired tab) are inverted: `DelayLoadScreens: true` matches "Disable delayed load" set to Off.
- **Orientation**: `pp apps sync` swaps width and height without touching the controls. Studio, on the other hand, shrinks all controls on each orientation change, without restoring them when switching back.
- **Dependencies**: `Updates.NewAnalysisEngine: false` requires `ModernControls` and `UserDefinedTypes` set to false (Studio refuses otherwise); `pa-settings` reports it and `pp apps sync` refuses to write.
- **Offline** (`General.Offline`): only the flag is written. Studio, on the other hand, adds a screen with a sync button when enabling it.
- **Not supported**: name, icon and colors (`PublishInfo.json`, `meta.xml`), coauthoring (solution `meta.xml`).
- **After `pp push`**: Studio keeps the settings written outside Studio. Publishing without changing anything does not save the app again: pac's version is published as is.
- **Template**: `templates/apps/canvas/settings.yaml` (in English: `settings.en.yaml`), copied and applied by `pp apps new`: responsive layout, row limit at 2000, modern controls, `App.OnStart` disabled (startup through `App.StartScreen` and the named formulas of `App.Formulas`; launch actions in `OnVisible` of the first screen, with a guard since it runs again on each display). Power Fx 1.0 (`powerfxv1`) is not enabled, and `settings.yaml` refuses it: Studio does not offer it and an app pushed with the flag no longer opens correctly.

Code: `core/canvas-settings.mjs` (settings catalog).

## Test Studio tests

UI tests are declared in `apps/<App>/tests/*.yaml` (one suite per file, global properties in `_app.yaml`) and written to the `.msapr` by `pp apps sync` / `pp apps tests sync`, then run in Studio or through the play link. Tests created in Studio: `pp apps tests pull`. Format, commands, identifiers and limits: [tests.md](tests.md).

## Component libraries

A library is a canvas app of library type (`CanvasAppType` 1 in its `meta.xml`). `pp pull` unpacks it into `libraries/<Lib>/`; same cycle as apps (components in `Src/Components/*.pa.yaml`, validators, pack, then opening, saving and publishing in Studio). `pp libraries new <Name>` creates one in the solution, with an empty component `Composant1` as Studio does (without a component, Studio does not save it).

An app that imports a component keeps a copy of it in its `.msapr` (`msapp/Components/<id>.json`, missing from the `.pa.yaml`), linked to the library by `LibraryDependencies` (`Properties.json`); in the `.pa.yaml`, the instance carries `ComponentLibraryUniqueName`. Microsoft doc: [Component library ALM](https://learn.microsoft.com/power-apps/maker/canvas-apps/component-library-alm).

- **Update**: once the library is published in Studio and brought back by `pp pull`, `pp apps sync` copies its definition into the apps that import it, like the Studio "Update" button (definition, copies carried by the instances, template, version noted in `LibraryDependencies`). The copy comes from the library's `.msapr`: an unpublished change to its sources is not propagated. `pa-libraries` reports an app that is behind.
- **Typing and tests**: `pa-formulas` types the instances (found through `ComponentLibraryUniqueName`) from the library's sources (`libraries/<Lib>/Src/Components/`); `pp apps tests run` runs them from these same sources. Library outside the project: instances not typed, opaque at run time.
- **Importing and removing** a component in an app: in Studio.

Code: `core/canvas-libraries.mjs`.

## Limits

- Actions bound to a table (`WadlMetadata`, `ApiId`, `CdsActionInfo`, present on Contacts): not supported. To call them, add the table from Studio.
- Data sources: Dataverse of the current environment only (`default.cds`). Connectors and other environments require a connection reference.
