# Changelog

[Français](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/branch/main/CHANGELOG.md)

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions according to [SemVer](https://semver.org/). Versions before 0.9.0 are rebuilt from the Git history: neither tagged nor published, each one points to its last commit.

## [Unreleased]

## [0.11.1] - 2026-11-30

### Engine
- Pp.Canvas 0.1.4: `app-screen.json` ships as contentFiles, like `controls.json` (copied into `engine/fx/dist/`). The `reference/controls/` copy, `scripts/sync-catalog.mjs`, `scripts/catalog-sync-test.mjs` and the engine's `dumpCatalog` endpoint are removed: a bump propagates through `npm run build:engine`.
- `PP_LANG` is applied by the library on the first message: the engine host no longer calls it. `UseTerminalLanguage()` remains available for a host that handles the language per request.
- Fixtures conform to the schema (`ComponentLibraryUniqueName: pptst_libtest`, folder `fixtures/libraries/pptst_libtest`): `validators/pa-yaml-schema` no longer locks the two deviations.
- Invalid simulated responses: still `InvalidDataException`, one line per entry in the message; the typed list travels in `e.Data["Errors"]` (`ConnectorData.ErrorsKey`) for a detailed report.

## [0.11.0] - 2026-11-29

### Engine
- The toolkit's Power Fx engine is replaced by the [Pp.Canvas](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas) library: app loading (`AppLoader`), typing and binding (`AppTypes`), test execution (`TestRunner`). `engine/fx` keeps only the reporting policy (`AppChecker`, `FormulaColumnChecker`) and the JSON host (~3.2k engine lines removed).
- Catalog and corpus: toolkit copies removed, the library produces them. `controls.json` comes from the pinned package (contentFiles copied into `engine/fx/dist/`, read by the Node validators); the fixture corpus from the `Pp.Canvas.Fixtures` content package (cache per version); `reference/controls/` only keeps `app-screen.json`, an embedded resource with no file path.
- Language of the library messages: `PP_LANG` now applies to the engine host. Previously `Pp.Canvas` followed the system culture (English on Linux, French on Windows): same apps, diagnostics varying with the machine.

### Infrastructure
- Automated release: the `v*` tag triggers the gate (tag == version, lint, tests), `npm publish` to the Forgejo registry and the tag release with the `.tgz` attached ([release.yml](.forgejo/workflows/release.yml)).
- Guards: `scripts/catalog-sync-test.mjs` (in `npm test`) checks the `app-screen.json` copy, the package content and the control count; `scripts/sync-catalog.mjs` recopies after a bump. Fixtures cache written atomically (two tests started together no longer tread on each other).
- Portable CI: the golden fixture `reference/apptests/studio-sample.json` is pinned to CRLF (`.gitattributes`) — the format observed from Studio, which `pp apps sync` rewrites byte for byte, used to be normalized to LF at checkout and the two golden tests failed on any clone. `scripts/run-tests.mjs` logs the full output of failing tests under `CI`.

## [0.10.0] - 2026-11-18

### Security
- `pac` and `az` arguments escaped, environment URL validated (injection possible from `pp.config.json`).

### Changed
- The project's pac account is in `pp.local.json` (ignored by Git) instead of `pp.config.json`: several developers can work on the same repo.
- `pp push` asks for confirmation showing the target URL; outside `dev`, `--yes` is refused for `pp push` and for any deletion.
- Plan, confirmation and execution loop shared by all `plan`/`push` commands (`cli/apply.mjs`).
- Power Fx engine shipped compiled (`engine/fx/dist/`): the .NET 10 runtime is enough, the SDK is only needed if the sources change (recompilation with a lock and a timeout).
- `pp tables push` regenerates the tables in the apps that use them.
- Sheets of common connectors shipped (Dataverse, Office 365 Outlook, Mail, SharePoint, Teams, Office 365 Users, OneDrive for Business, Approvals); the others are written to the project's `connectors/`, to be versioned, and no longer to the toolkit installation; `pp flows connectors refresh` writes the environment's list there (`_list.json`), which replaces the shipped one. Custom connectors refused.
- Power Apps CLI (`pa`) resolved as an npm dependency.
- Node 22.2 minimum.
- Module documentation moved to `docs/fr/`.

### Fixed
- `pp init` no longer overwrites `.gitignore` or `.zed/`.
- `pp pull` keeps all of `apps/<App>/tests/` and asks for confirmation before overwriting uncommitted work.
- Atomic write of the `.msapr`.

### Added
- `pp apps export <App>`: out-of-solution package of the app (`manifest.json` + `.msapp`), to import with "Import canvas app".
- English: messages of the CLI, the validators and the Power Fx engine, files created by `pp init` and `pp apps new` (examples as `_example.yaml`), README, changelog and documentation (`README.en.md`, `CHANGELOG.en.md`, `docs/en/`). Message language chosen by `PP_LANG` (`fr` or `en`), otherwise the system language.
- `THIRD-PARTY-NOTICES.md`: redistributed third-party code and libraries, notice of non-affiliation with Microsoft.
- `npm publish` refuses a dirty Git tree, a failing lint or test, and checks that the shipped engine matches its sources.
- Forgejo CI workflow (Linux and Windows).
- Tests with a fake `pac`; online tests identified by file suffix, timeout per test.
- README: Getting started, Commit before pulling and Troubleshooting sections.

### Removed
- Microsoft descriptions from the control catalog, raw files (`reference/controls/raw`, `reference/apptests`) from the package.

## [0.9.1] - 2026-11-11

### Changed
- Package renamed `@gdelaunay/pp-toolkit`: the scope routes the toolkit to the Forgejo registry, dependencies stay on npmjs.

## [0.9.0] - 2026-11-11

First distributed version: global npm package on the Forgejo registry.

### Added
- Offline tests of the toolkit logic and of the light canvas validators, `npm test` runner (`--online` for online tests).
- Lint (`.editorconfig`, eslint), `.mailmap`.
- Power Fx engine smoke test, canary for the internal members used.
- Guided CLI input errors (unknown option, missing path), missing npm dependency explained.

### Changed
- Power Fx engine: `dotnet` chosen according to the required SDK, several apps per invocation.
- Performance: tables read in parallel, YAML parsed once per pass, zip archive read once and grouped writes.
- Line endings fixed to LF.

### Fixed
- Folder traversal tolerant of broken links and forbidden folders.

## [0.8.0] - 2026-11-07

### Added
- Test runtime: simulated connectors (`tests/connectors`), operations typed from the WADL, responses checked by pa-formulas.
- Test runtime: library components executed.
- Data: local address without a token (DataWorld).

### Changed
- Test runtime: `Patch` of a missing row becomes an insert (upsert, as in Dataverse).

### Fixed
- Data: next page link over http, lookup to a missing table dropped with a warning.

## [0.7.0] - 2026-11-02

### Added
- `pp apps tests run`: local run of Test Studio tests on the Power Fx interpreter, without publishing the app.
- Runtime: galleries (including nested ones), forms and their validation, classic and modern input controls, local components, timers on a virtual clock, test data (`tests/data`), `User()`, `Param()`, `SaveData`/`LoadData`, `Errors`, `Revert`, `Defaults`, `Choices`, `DataSourceInfo`.
- Behaviors observed in Power Apps and reproduced (column constraints, timer cycle edges, `Errors` on failed writes).

## [0.6.0] - 2026-10-31

### Added
- Power Automate: flow validator (structure, `runAfter`, WDL expressions, references, connections, child flows, connector operations and parameters).
- `pp flows`, `pp flows new` (manual, schedule, dataverse templates), `pp flows activate`, `pp push --activate`, flow state in `pp check`.
- `pp flows connectors refresh | get`; missing sheets fetched by `pp push` and `pp flows`.
- `pp validate --file` on a flow.

### Fixed
- `pp pull`: local solution emptied when `pac solution sync` crashes (backup copy restored, incomplete solution cloned again).

## [0.5.0] - 2026-10-30

### Added
- Model-driven apps: `pp mda plan | push` from `mda/*.yaml` (generated sitemap, tables, views, forms), `--destructive`.
- `pp views pull` and `pp forms pull`.

## [0.4.0] - 2026-10-29

### Added
- Test Studio tests: `apps/<App>/tests/*.yaml` written to the `.msapr` (`pp apps tests sync`) and extracted (`pp apps tests pull`), pa-tests validator, typed formulas.
- Data: `pp data plan | push | pull | query` from `data/*.yaml` and `data/*.csv`.
- Component libraries: `pp libraries new`, typed instances, offline update of apps, pa-libraries validator.
- `pp apps new --template`.
- Connection references: `pp connections plan | push | pull | link`.
- Environment variables: `pp variables plan | push | pull`.
- Views and forms: `pp views` and `pp forms` (plan, push) without overwriting the maker.
- `pp tables erd` (Mermaid diagram).
- `--destructive` for tables and data.
- Control catalog summary (`reference/controls/index.md`).

### Changed
- `pp tables apply` renamed `pp tables push`.

## [0.3.0] - 2026-10-28

### Added
- Canvas control catalog (`reference/controls`).
- Canvas validators: pa-controls, pa-qa, pa-datasources, pa-settings, pa-formulas (Power Fx typing by the `engine/fx` engine, compared with `compile_canvas`).
- `pp apps add-table` and `pp apps sync`: data sources from `datasources.yaml`, settings from `settings.yaml`.
- `pp apps new`: empty app from a template (tablet or phone).
- Formula columns: formula written from the YAML, checked before sending.
- `pp init`: publisher chosen or created.

## [0.2.0] - 2026-10-27

### Added
- `pp init`: interactive project setup (profile, environment, solution, files).
- pac and az sign-ins checked, login offered; the project's pac profile selected again automatically.
- Dataverse Web API client authenticated by az.
- Dataverse tables: `pp tables plan | apply | pull` from `tables/*.yaml` (columns, choices, lookups, N:N relationships, keys, autonumbering, file, image and formula columns, multilingual labels), schema and validator.

### Changed
- Project renamed pp-toolkit.

## [0.1.0] - 2026-10-01

### Added
- `pp` CLI in Node (`cli`, `core`, `components`, `validators`, `reference`): `pull`, `push`, `pack`, `status`, `check`, `validate`, `maker`.
- `pa.yaml` validator, Zed tasks.

[Unreleased]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/v0.11.1...main
[0.11.1]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/v0.11.0...v0.11.1
[0.11.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/v0.10.0...v0.11.0
[0.10.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/v0.9.1...v0.10.0
[0.9.1]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/v0.9.0...v0.9.1
[0.9.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/8687610...v0.9.0
[0.8.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/8687610
[0.7.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/8534f58
[0.6.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/5a3301a
[0.5.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/2b278d2
[0.4.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/8b3cb8a
[0.3.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/a3894ce
[0.2.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/db9ad5e
[0.1.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/7a70b1a
