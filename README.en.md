<div align="center">

<img src="assets/canvas.svg" alt="Canvas" width="72" height="72" />
<img src="assets/dataworld.svg" alt="Dataverse" width="72" height="72" />
<img src="assets/flow.svg" alt="Flow" width="72" height="72" />

# pp-toolkit

**`pp` CLI to develop Power Platform solutions locally: `pac` orchestration, static validation of the sources and a technical reference (schemas, `pac` docs).**

[![CI](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/actions/workflows/ci.yml/badge.svg)](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/actions)
[![Release workflow](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/actions/workflows/release.yml/badge.svg)](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/releases)
[![Package](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fforgejo.gdelaunay.fr%2Fapi%2Fv1%2Fpackages%2Fgdelaunay%3Ftype%3Dnpm%26q%3Dpp-toolkit&query=%24%5B0%5D.version&label=%40gdelaunay%2Fpp-toolkit&logo=npm&color=cb3837)](https://forgejo.gdelaunay.fr/gdelaunay/-/packages/npm/@gdelaunay%2Fpp-toolkit)
[![Node](https://img.shields.io/badge/node-%E2%89%A5%2022.2-b8bb26)](https://nodejs.org)

[**Français**](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/branch/main/README.md) · [**Getting started**](#getting-started) · [**Commands**](#commands) · [**Documentation**](#module-documentation) · [**Troubleshooting**](#troubleshooting) · [**Changelog**](CHANGELOG.en.md) · [**Download**](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/releases) · [**npm packages**](https://forgejo.gdelaunay.fr/gdelaunay/-/packages/npm/@gdelaunay%2Fpp-toolkit)

</div>

---

The toolkit is installed globally with npm (once per machine). A project matches one Power Platform solution. It starts from an empty repo: `pp init` creates `pp.config.json` in it, then `pp pull` exports the solution from the environment and extracts its sources into `solutions/`.

```
my-project/            project Git repo
  pp.config.json       solution and environments, written by pp init
  pp.local.json        the project's pac account on this machine, ignored by Git
  solutions/<name>/    solution sources, extracted by pp pull
  apps/<name>/         unpacked canvas apps (+ datasources.yaml, settings.yaml, tests/)
  tables/*.yaml        table specs (pp tables)
  views/*.yaml         views (pp views)
  forms/*.yaml         forms (pp forms)
  mda/*.yaml           model-driven apps (pp mda)
  data/*.yaml|csv      records (pp data)
  connections.yaml     connection references (pp connections)
  variables.yaml       environment variables (pp variables)
```

## Requirements

- [Node.js 22.2+](https://nodejs.org/en/download)
- [Power Platform CLI](https://learn.microsoft.com/power-platform/developer/cli/introduction) (`pac`)
- [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) (`az`): `pp tables`, `pp data` and canvas app tables
- [.NET 10 runtime](https://dotnet.microsoft.com/download) or later: Power Fx formula validation (engine shipped compiled)

`pp init` checks they are present. The toolkit relies on two undocumented behaviors of `pac`: its profile file (`authprofiles_v2.json`, falling back on `pac auth who`) and errors reported by an `Error:` line despite exit code 0. A `pac` update can change them.

## Installation

Once per machine (Node 22.2+):

```
npm config set "@gdelaunay:registry" https://forgejo.gdelaunay.fr/api/packages/gdelaunay/npm/
npm install -g @gdelaunay/pp-toolkit
```

The `@gdelaunay` scope comes from the Forgejo registry, the rest from npmjs. Update: `npm update -g @gdelaunay/pp-toolkit`. `pp --version` shows the installed version.

Then in the project repo (new folder, after `git init`): `pp init`.

**Language**: messages, examples written by `pp init` and Zed tasks in French or English. `PP_LANG=fr` or `PP_LANG=en`, otherwise the system language (English if it is not French).

`init` asks for the pac profile, the environment and the solution (existing, or new with a publisher from the environment or created on the fly, which requires `az`), then generates `pp.config.json`:

```json
{
  "solution": "MySolution",
  "environments": { "dev": "https://<org>.crm<N>.dynamics.com/" },
  "checkerGeo": "France"
}
```

Environment at a local address (`http://localhost:5555`, DataWorld): `pp data` calls it without an az token.

`pp.local.json` (ignored by Git) holds the account of the project's pac profile on this machine: `{ "pac": { "user": "me@customer.com", "tenant": "<tenant id>" } }`. Written by `init`; in a cloned project, by the first online command that succeeds, with the active profile. The active pac profile is global to the machine: each command selects the project's profile again if another one is active. Two projects with different accounts, in two terminals, fight over it: run their commands one after the other. `pp connections link` likewise changes the account of the `pa` CLI, then restores it.

## Getting started

Typical work cycle, in the project repo:

1. `pp init`: pac profile, environment, solution; offers a first `pull`.
2. `git commit`: clean starting point.
3. Edit the sources: `apps/<App>/Src/*.pa.yaml`, `tables/*.yaml`, `views/`, `forms/`, `data/`…
4. `pp validate`: errors show up before anything is sent.
5. Dataverse modules: `pp tables` shows the plan, `pp tables push` applies it (same for `views`, `forms`, `mda`, `data`, `connections`, `variables`).
6. `pp push`: pack, import and publish the solution to `dev`.
7. Open each modified canvas app in Power Apps Studio, save and publish it (required by pac for an app packed from YAML).
8. `git commit`, then `pp pull`: brings back what Studio and the maker changed.

### Commit before pulling

`pp pull` replaces `solutions/<name>/`, `apps/` and `libraries/` with the content of the environment: a local change that was not pushed is lost. It asks for confirmation if it sees uncommitted work in these folders. Module pulls (`pp tables pull`, `pp views pull`…) rewrite the YAML and ask for confirmation before removing an item from it; `pp data pull <table>` replaces the records of the file without confirmation. Committing before any pull lets you review the difference with `git diff` and go back.

## Commands

`pp <command> [--env dev] [--solution X] [--file f] [--root dir] [--yes]`

| Command | Effect |
|---|---|
| `init [folder]` | Interactive: pac profile, environment, solution (existing or new); writes `pp.config.json`, `pp.local.json`, the editor config and example specs, completes `.gitignore`, then offers a `pull` |
| `status` | pac profile, az account, targeted solution and environment |
| `pull` | `clone` then `sync` of the solution; unpacks canvas apps into `apps/<name>/` and component libraries into `libraries/<name>/`. Asks for confirmation if `solutions/`, `apps/` or `libraries/` hold uncommitted work (`--yes` skips it) |
| `validate [paths…]` | Runs the validators (whole project, given paths or component of `--file`) |
| `pack` | `validate`, repack of canvas apps, then `out/<solution>.zip`. `--file` limits it to the component concerned |
| `push` | `pack`, then import and publish to `--env`, after confirmation showing the target URL (`--yes` skips it, except outside `dev`) |
| `check` | `pack`, then Solution Checker (`out/checker`) |
| `tables [push\|pull]` | Tables, columns, choices, lookups, keys: push creates or updates in the solution then regenerates the affected tables in the apps that use them, pull brings them into `tables/*.yaml` ([docs/en/tables.md](docs/en/tables.md)) |
| `views [push\|pull]`, `forms [push\|pull]` | Public views and main forms: push completes them without overwriting maker settings, pull brings them into the YAML ([docs/en/views-forms.md](docs/en/views-forms.md)) |
| `mda [push]` | Model-driven apps: push creates or updates the app, its sitemap (generated) and its components ([docs/en/model-apps.md](docs/en/model-apps.md)) |
| `apps [sync\|add-table\|tests\|new\|export]` | Canvas apps: `sync` applies tables, settings, tests and library components to the `.msapr`, `add-table` adds tables, `tests` manages and runs Test Studio tests, `new` creates an app, `export` writes its out-of-solution package ([docs/en/canvas.md](docs/en/canvas.md), [docs/en/tests.md](docs/en/tests.md)) |
| `libraries new <Name>` | Creates an empty component library in the solution ([docs/en/canvas.md](docs/en/canvas.md#component-libraries)) |
| `data [push\|pull\|query]` | Records: push/pull through `data/*.yaml\|csv`, `query <table>` displays ([docs/en/data.md](docs/en/data.md)) |
| `connections [push\|pull\|link]` | Connection references: push/pull through `connections.yaml`, `link` links each reference to an existing connection or one created with `pa` ([docs/en/connections.md](docs/en/connections.md)) |
| `variables [push\|pull]` | Environment variables: push creates or updates definitions (solution) and values (`--env`), pull brings them into the YAML ([docs/en/variables.md](docs/en/variables.md)) |
| `flows [new\|activate\|connectors]` | Solution flows: without action, state and references not ready; `new` creates from a template, `activate` turns flows on after checking the references, `connectors` fetches connector sheets ([docs/en/flows.md](docs/en/flows.md)) |
| `maker` | Opens the maker portal on the environment |

`push`/`pull` commands compare the YAML with the environment or the solution and show a plan. `--yes` skips the confirmation, `--destructive` also deletes what is missing from the YAML. Outside the `dev` environment, the target is shown, and `--yes` is refused as soon as there are deletions (and for `pp push`): confirm by hand, in a terminal. Details per module: docs below.

Any validation error blocks `pack`, `push`, `check` and module pushes.

Online commands check the pac profile (`pac auth create` if missing) and, for Dataverse modules, `az login` in the profile's tenant; `connections link` uses `pa auth login` (Power Apps CLI, bundled with the toolkit).

## Module documentation

| Module | Doc |
|---|---|
| Canvas apps: work cycle, validators, Dataverse tables of apps, component libraries | [docs/en/canvas.md](docs/en/canvas.md) |
| Test Studio tests: `apps/<App>/tests/*.yaml`, `pp apps tests` (including local run) | [docs/en/tests.md](docs/en/tests.md) |
| Power Fx formulas: `pa-formulas` validator, `engine/fx/` engine, local test run | [docs/en/powerfx.md](docs/en/powerfx.md) |
| Dataverse tables: `tables/*.yaml` specs, `pp tables` | [docs/en/tables.md](docs/en/tables.md) |
| Views and forms: `views/*.yaml`, `forms/*.yaml`, `pp views`, `pp forms` | [docs/en/views-forms.md](docs/en/views-forms.md) |
| Dataverse data: `data/*.yaml` and `data/*.csv`, `pp data` | [docs/en/data.md](docs/en/data.md) |
| Connection references: `connections.yaml`, `pp connections` | [docs/en/connections.md](docs/en/connections.md) |
| Environment variables: `variables.yaml`, `pp variables` | [docs/en/variables.md](docs/en/variables.md) |
| Power Automate flows: `pp flows`, writing the JSON, `flows-schema` validation, connector sheets | [docs/en/flows.md](docs/en/flows.md) |

## Troubleshooting

| Message | What to do |
|---|---|
| `.NET runtime 10 or later not found`, formulas not checked | Install the .NET runtime (the SDK is not needed). `dotnet` is looked up in `DOTNET_ROOT`, the PATH, `%LOCALAPPDATA%\Microsoft\dotnet` then `~/.dotnet`. As long as formulas are not checked, `pack` and `push` are blocked |
| `No pac profile for <account>` | `pac auth create --tenant <tenant>` for this account. If `pp.local.json` holds someone else's account, delete it: the next command saves the active pac profile |
| `az token unavailable`, `No valid az session` | `az login --allow-no-subscriptions --tenant <tenant>`; `pp status` shows the project's tenant |
| `SELF_SIGNED_CERT_IN_CHAIN` (corporate proxy) | The toolkit adds the system certificates to Node's when Node allows it; otherwise, `NODE_EXTRA_CA_CERTS` pointing to the proxy's certificate authority |
| `Cannot confirm outside a terminal: run again with --yes` | Run the command in a terminal, or add `--yes` (refused outside `dev` for `pp push` and deletions) |
| `The previous pull was interrupted` | Accept the proposed restore: it puts the solution back as it was before that pull |
| `pa CLI missing`, `pa CLI not signed in` | Reinstall the toolkit; `pa auth login` to sign in |

## Structure

```
cli/          entry point and commands
core/         project config, pac and pa calls, sign-in, Dataverse Web API, solution, tables, views/forms, model-driven apps, data, connection references, environment variables, flows
components/   transformations per component type (canvas-app, flow)
validators/   validators, discovered automatically
engine/fx/    .NET host of the Pp.Canvas engine: reporting policy, local test run; compiled into dist/ (npm run build:engine, automatic before each pack; restores Pp.Canvas and the Power Fx fork from the Forgejo NuGet feed)
reference/    schemas (pa.yaml, tables, views, forms, mda, data, connections, variables, tests), control catalog, app settings, flows reference (connectors, functions, built-ins), pac and Web API docs
templates/    files copied into projects: canvas app and flow templates, example specs (tables, views, forms, mda, data, connections, variables); English variant in .en (exemple.en.yaml)
i18n/         English translation of messages (en.json, keys: French text of the code)
docs/         module documentation, fr/ and en/
scripts/      reference regeneration (controls, flows), test runner (npm test), offline and online tests
_upstream/    external sources, not versioned
sandbox/      local test project, not versioned: pp --root sandbox (or pp from sandbox/)
```

**External sources**: `_upstream/` holds external sources, ignored by Git, to copy or clone after cloning the toolkit. They are used to regenerate the reference or as a reference for the runtime; the toolkit works without them.

- **Flows**: `reference/flows/functions.json` and `builtins.json` are generated from [Azure/LogicAppsUX](https://github.com/Azure/LogicAppsUX) (MIT), cloned into `_upstream/logic-apps/`; `core/wdl/expression.mjs` is a port of it. Clone and regeneration commands: [reference/flows/UPSTREAM.md](reference/flows/UPSTREAM.md).
- **Canvas QA**: the `QACHK-*` rules of the `pa-qa` validator come from the canvas-apps plugin of [power-platform-skills](https://github.com/microsoft/power-platform-skills/tree/main/plugins/canvas-apps) (`references/QAChecks.md`), expected in `_upstream/canvas-apps/`.
- **Runtime**: `_upstream/` also holds `pp-runtimes` (`canvas/`, `database/`), the full runtime product (server, recalculation, rendering) and DataWorld; the canvas semantics shared by both is the `Pp.Canvas` library (Forgejo NuGet, [docs](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/en/README.md)).

The control catalog does not come from `_upstream/`: `controls.json` is delivered by the [Pp.Canvas](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas) package (contentFiles, copied into `engine/fx/dist/` at build time); `reference/controls/` only keeps `app-screen.json`, a synchronized copy of the embedded resource that has no file path ([documentation](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/en/reference.md)): the library produces, the toolkit reads.

**Validator**: `validators/<id>/index.mjs` exports `{ id, description, match(file), run(files, ctx) }` and returns diagnostics `{ file, line, col?, severity, message, rule? }`, displayed as `file:line:col: error: message [id/rule]`.

**Component**: only needed to transform files around pull/pack. Optional hooks: `sourceOf`, `afterPull`, `beforePack` (see `components/index.mjs`).

## Zed

`.zed/tasks.json` (in English: `tasks.en.json`, copied by `pp init` as `tasks.json`) exposes the commands as `PP: …` tasks (`alt-shift-t`): they call `pp` from the PATH, so they are the same on every machine. `.zed/settings.json` maps 9 YAML schemas: pa.yaml (`*.pa.yaml`), tables, views, forms, mda, data, connections, variables and app-tests; `pp init` rewrites them as absolute paths to the toolkit installation.

## Publishing (maintainers)

Release: move the `[Non publié]` section of `CHANGELOG.md` (and `[Unreleased]` of `CHANGELOG.en.md`) under the version number and commit it, then (`npm version` bumps package.json, commits and tags):

```
npm version patch|minor|major
git push --follow-tags
```

The `v*` tag triggers [release.yml](.forgejo/workflows/release.yml): it checks that the tag equals the `package.json` version and runs the test suite, publishes to the [Forgejo npm registry](https://forgejo.gdelaunay.fr/gdelaunay/-/packages) (`NPM_TOKEN` repository secret), then creates the tag release with the `.tgz` as archive. Nothing else to do: the registry is the install channel, the asset is traceability only.

Publishing from your own machine (avoid, CI does it): Forgejo token (Settings → Applications, package permission Read and Write) then `npm config set //forgejo.gdelaunay.fr/api/packages/gdelaunay/npm/:_authToken=<TOKEN>`. `npm whoami` does not work on Forgejo (endpoint not implemented): the first `npm publish` acts as the token test.

---

<sub>Independent project, not affiliated with or endorsed by Microsoft. The Power Apps formats and behaviors it supports were documented by observation (exported files, results in Studio), for interoperability. Microsoft, Power Platform, Power Apps, Power Automate and Dataverse are trademarks of the Microsoft group of companies.</sub>
