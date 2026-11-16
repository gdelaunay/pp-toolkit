# Model-driven apps (`pp mda`)

Describe basic model-driven apps in YAML (navigation, tables, views and forms offered) and apply them to the dev environment, in the project's solution.

The **sitemap is generated** from the YAML and replaced on each push. The rest of the app (other components, settings made in the maker) is kept.

## Usage

```
pp mda                    # plan: apps to create (+), update (~), components to remove (-)
pp mda push               # mda/*.yaml → environment, in the solution, then publishing and validation of the app
pp mda push --destructive # also removes from the app the tables, views and forms missing from the YAML
```

`--yes` without confirmation (required outside a terminal).

## Format

One file per app in `mda/` (files starting with `_` are validated but ignored). Example: `templates/mda/exemple.en.yaml`, copied by `pp init` to `mda/_example.yaml`. Schema: `reference/schemas/mda.schema.yaml` (`mda-schema` validator).

```yaml
# mda/projects.yaml
Name: Project management           # display name
UniqueName: ProjectManagement      # without prefix: the app is matched by this name, prefixed
Description: Project tracking      # optional
Navigation:                        # sitemap groups, in order
  - Group: Projects                # text or { en: …, fr: … }
    Tables:
      - Project                    # all its views and forms
      - { Table: account, Views: [Active Accounts], Forms: [Account] }   # only these
```

Tables: name without prefix or logical name, as in `tables/*.yaml`. Public views and main forms: by their name, to be created first with `pp views push` / `pp forms push`. An item that cannot be found blocks the plan.

## Push

| Item | Missing from the environment | Present | Missing from the YAML |
|---|---|---|---|
| App | created (default icon, Unified Interface) | name and description updated | ignored: never deleted |
| Sitemap | created and attached | replaced if its groups or tables differ | — |
| Table, view, form of the app | added | kept | reported, removed with `--destructive` |

- Sitemap: one area, one group per `Navigation` entry, one subarea per table (label of the table).
- An existing app or sitemap outside the solution is added to it.
- Components are saved as in the designer (full list): a component of an unsupported type (other than tables, views, forms, charts, processes, sitemap) blocks the plan rather than being lost.
- After publishing, the issues found by the app validation (like "Validate" in the designer) are shown.

## Scope

- Done: app, single-area sitemap, tables, public views and main forms offered.
- Out of scope: several areas, URL links and dashboards in the sitemap, app security roles, icon, `pull`.

Code: `core/model-apps.mjs`, `cli/commands/mda.mjs`.
