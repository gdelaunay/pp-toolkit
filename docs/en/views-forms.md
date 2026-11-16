# Views and forms (`pp views`, `pp forms`)

Describe the public views and main forms of tables in YAML, and apply them to the dev environment, in the project's solution.

The YAML **guarantees its items are present**, it does not own the view or form: the XML of the environment is read and patched, never regenerated. What was done in the maker (PCF control, field settings, header, extra tabs) is kept.

## Usage

```
pp views                  # plan: views to create (+), update (~), with columns to remove (-)
pp views push             # views/*.yaml → environment, in the solution, then publishing
pp forms                  # same for forms/*.yaml
pp forms push --destructive   # also aligns with the YAML: removes what is not in it
pp views pull             # environment → YAML, for the views already in the YAML
pp views pull PpProject   # lists the views of the table (✓: already in the YAML)
pp views pull PpProject "Active projects"   # adds this view to the YAML
pp pull                   # brings the views and forms (XML) into solutions/
```

`--yes` without confirmation (required outside a terminal).

## Format

One file per table in `views/` and in `forms/` (files starting with `_` are validated but ignored). Examples: `templates/views/exemple.en.yaml` and `templates/forms/exemple.en.yaml`, copied by `pp init` to `_example.yaml`. Schemas: `reference/schemas/views.schema.yaml` and `forms.schema.yaml` (`views-forms-schema` validator).

```yaml
# views/project.yaml
Table: PpProject                   # name without prefix (table of the YAML) or logical name (account)
Views:
  - Name: Active projects          # public view, matched by its name
    Columns: [Name, Customer, { Name: createdon, Width: 125 }]   # default width: 150
    Order: [{ Column: createdon, Descending: true }, Name]
    Filter:
      - { Column: statecode, Value: 0 }                   # Operator: eq by default
      - { Column: statuscode, Operator: in, Value: [1, 2] }
```

```yaml
# forms/project.yaml
Table: PpProject
Forms:
  - Name: Information              # main form, matched by its name
    Tabs:
      - Name: general              # tab matched by its name, otherwise by its label
        Label: General             # text or { en: …, fr: … } (default: Name)
        Sections:
          - Name: details
            Label: Details
            Columns: [Name, Customer, ownerid]
```

Columns: name without prefix or logical name, as in `tables/*.yaml`. A column that cannot be found in the environment blocks the plan.

## Push

| Item | Missing from the environment | Present | Missing from the YAML |
|---|---|---|---|
| View, form | created | completed (next rows) | ignored: never deleted, even with `--destructive` (system views, original forms) |
| View column | added at the end of the view | kept, width updated if given | reported, removed with `--destructive` |
| Sort, filter | written | replaced if they are in the YAML, kept otherwise | kept |
| Tab, section | added at the end | label updated if `Label` is given | reported, removed with `--destructive` |
| Field | added at the end of the section | cell left as is (control, settings) | reported, removed with `--destructive` |

- A field already placed in another section stays where it is (warning); `--destructive` moves its cell as is, PCF control included.
- Field added: label of the column, control of its type taken from a form of the table, otherwise standard control. Image: no known standard control; as long as no form of the table contains one, an image column blocks the plan. Place it once in the maker, its control is then reused.
- An existing view or form outside the solution is added to it; a table added with all its subcomponents already covers them.
- The affected tables are published at the end (`PublishXml`).

## Pull: environment → YAML

Brings into the YAML what was changed in the maker. Only the views and forms **already in the YAML** are read: adding a table to the solution with all its components adds nothing. To add one, name it (`pp forms pull <table> <name…>`), in the table's file or in a new `<table>.yaml` file.

- Files changed in place, property by property (`Columns`, `Order`, `Filter`; `Tabs`): a property equivalent to the environment is not rewritten, comments outside changed properties are kept.
- Column names: the one already written, otherwise without prefix for the publisher's columns, logical name for the others. Tab and section names: those of the YAML when the item is matched there (name, otherwise label).
- Width written only if it differs from 150; `Label` only if it differs from `Name`.
- Ignored, with a warning: columns of related tables, subgrids and other items without a column, field placed twice (kept at its first position). A nested or OR filter is left as is in the YAML.
- View or form of the YAML missing from the environment: removed, after confirmation (it may also have been added to the YAML without `push`). `--yes` to skip it, required outside a terminal.

## Scope

- Done: public views (table columns, sort, AND filter, operators with a list of values), main forms (single-column tabs, sections, fields of all types, image after a first time in the maker), multilingual labels, destructive mode on their content.
- Out of scope: columns of related tables, nested or OR filters, subgrids, header and footer, quick forms and cards.

Code: `core/views-forms.mjs`, `core/views-forms-pull.mjs`, `cli/commands/views.mjs` (shared by both commands).
