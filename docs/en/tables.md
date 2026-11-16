# Dataverse tables (`pp tables`)

Describe tables and columns in versioned YAML files (often written by an LLM from the functional specs, then reviewed), create or update them in the dev environment, directly in the project's solution, and bring back into these YAML files the changes made in the maker.

## Usage

Specs in `tables/*.yaml` at the root of the project, in the format of `reference/schemas/tables.schema.yaml`: Dataverse Web API names, with shortcuts (labels as text, publisher prefix added). Full example: `templates/tables/exemple.en.yaml`, copied by `pp init` to `tables/_example.yaml`. Files whose name starts with `_` are validated but ignored by `pp tables`.

```
pp tables                # plan: what would be created (+) or updated (~) in the environment
pp tables push           # YAML → environment, attached to the solution, then publishing
pp tables pull           # environment → YAML (changes made in the maker)
pp tables pull account   # generates the spec of a table missing from the YAML (tables/account.yaml)
pp tables erd            # entity-relationship diagram (Mermaid) in tables/erd.md and erd.html, offline
pp tables erd --open     # opens it in the browser (Mermaid loaded from a CDN)
pp tables erd --detailed # with the columns, in erd-detailed.md and .html (FK: lookup, UK: column of a key)
pp pull                  # brings the tables (XML) into solutions/, with the rest of the solution
```

Writing rules (for a human as for an LLM):
- names without prefix (`Project`, not `pptst_Project`); a table from another publisher is completed through `LogicalName`, like a standard table;
- `SchemaName` for a table described in the YAML, `LogicalName` to complete a table that does not come from it (`account`, `contact`);
- a reference (`Targets` of a lookup, `Target` of an N:N relationship, `GlobalOptionSet`, `KeyAttributes`) uses the name given in the YAML, or the logical name of an existing item (`account`);
- a missing property is worth its default (table of types): the YAML describes the full state of the table;
- options of an existing choice matched by their label: to rename one, give its `Value` (visible in the maker);
- `pp tables` to check before `pp tables push`.

## Work cycle

| Copy | Role |
|---|---|
| `tables/*.yaml` | Reference of the tables, versioned. Input of `push`, output of `pull` |
| Dev environment | Changed by `push` or in the maker |
| `solutions/<solution>/` (XML) | Output of `pp pull`, like the rest of the solution: never read by `pp tables` |

- **Change a table**: edit the YAML, `pp tables` to review the plan, `pp tables push`, then commit.
- **After a change in the maker**: `pp tables pull`. The plan reports the differences and reminds you of it.
- **Table created in the maker** (or standard table to complete): `pp tables pull <table>` generates its spec, to edit afterwards like the others.
- **Other environments** (test, prod): they receive the tables through the solution import, like the applications. `pp tables` only targets dev.

A difference between the YAML and the environment can come from either side; nothing tells which one. `push` sides with the YAML, `pull` with the environment.

## Pull: environment → YAML

The pull changes the YAML files in place: comments, order and formatting are kept, only the values that differ change.

- Different value: replaced. Value back to its default: removed (a default value already written is kept).
- Column, option, key or N:N relationship added in the maker: added at the end of the list. Only items with the publisher's prefix are taken into account.
- N:N relationship: written on the table that already declares it, otherwise on `Entity1` if this table is in the YAML, otherwise on the other one.
- Table, column, option, key or N:N relationship deleted in the environment: removed from the YAML (`-` in the display), after confirmation.
- Labels: plain text if only the base language is filled in, dictionary per language otherwise.
- Columns ignored, with a warning: unsupported types (customer, owner…), calculated and rollup columns.
- The `Merge` cascade of lookups is not brought back: Dataverse enforces `Cascade` to some tables (`account`…).

Confirmation: an item of the YAML missing from the environment may have been deleted in the maker, or added to the YAML without `push`; nothing tells them apart. If there are removals, the pull shows them and asks for confirmation before writing (`--yes` to skip it, required outside a terminal). The rest is written without confirmation.

Conversely, `push` deletes nothing in the environment without `--destructive` (see [Destructive mode](#destructive-mode)): deleting a column destroys its data.

## Languages

A label is written as plain text (base language of the organization) or per language code:

```yaml
DisplayName: { en: Project, fr: Projet }
```

Valid for all labels: tables, columns, descriptions, options, Yes / No, global choices, keys. Only the written languages are compared and changed: the other languages of the environment are kept. A language not installed in the environment blocks the plan.

| Code | LCID | Code | LCID | Code | LCID |
|---|---|---|---|---|---|
| `ar` Arabic | 1025 | `fr` French | 1036 | `nl` Dutch | 1043 |
| `bg` Bulgarian | 1026 | `fr-CA` French (Canada) | 3084 | `pl` Polish | 1045 |
| `ca` Catalan | 1027 | `gl` Galician | 1110 | `pt` Portuguese | 2070 |
| `cs` Czech | 1029 | `he` Hebrew | 1037 | `pt-BR` Portuguese (Brazil) | 1046 |
| `da` Danish | 1030 | `hi` Hindi | 1081 | `ro` Romanian | 1048 |
| `de` German | 1031 | `hr` Croatian | 1050 | `ru` Russian | 1049 |
| `el` Greek | 1032 | `hu` Hungarian | 1038 | `sk` Slovak | 1051 |
| `en` English | 1033 | `id` Indonesian | 1057 | `sl` Slovenian | 1060 |
| `en-GB` English (UK) | 2057 | `it` Italian | 1040 | `sr` Serbian (Latin) | 2074 |
| `es` Spanish | 3082 | `ja` Japanese | 1041 | `sr-Cyrl` Serbian (Cyrillic) | 3098 |
| `et` Estonian | 1061 | `kk` Kazakh | 1087 | `sv` Swedish | 1053 |
| `eu` Basque | 1069 | `ko` Korean | 1042 | `th` Thai | 1054 |
| `fi` Finnish | 1035 | `lt` Lithuanian | 1063 | `tr` Turkish | 1055 |
| | | `lv` Latvian | 1062 | `uk` Ukrainian | 1058 |
| | | `ms` Malay | 1086 | `vi` Vietnamese | 1066 |
| | | `nb` Norwegian | 1044 | `zh` Simplified Chinese | 2052 |
| | | | | `zh-HK` / `zh-TW` Traditional Chinese | 3076 / 1028 |

Table in `core/languages.mjs`. An LCID written as is (`1036: Projet`) is also accepted.

## Design

| Topic | Choice |
|---|---|
| Tool | Dataverse metadata Web API (`/api/data/v9.2/EntityDefinitions`…), called from Node (`fetch`) |
| Authentication | Azure CLI: `az account get-access-token`, in the tenant of the pac profile |
| Input | YAML files in `tables/`, validated by `reference/schemas/tables.schema.yaml` (`tables-schema` validator) |
| Attachment | `MSCRM.SolutionUniqueName` header: everything is created in the solution of `pp.config.json` |
| Behavior | `push`: creation, and non-destructive update (deletions and type changes with `--destructive`). `pull`: full alignment of the YAML, deletions included |

Toolkit requirements: `pac` and `az`. Missing sign-ins are offered on the fly (`pac auth create`, `az login --allow-no-subscriptions --tenant <pac tenant>`).

We do not generate the solution XML ourselves (verbose and fragile format): `push` goes through the Web API, then `pp pull` brings it back.

Code: `core/tables.mjs` (model, properties and defaults, plan), `core/tables-pull.mjs` (pull), `core/languages.mjs`.

## Commands

- **`pp tables`** (or `pp tables plan`): validates the YAML, reads the solution's publisher (prefix, option prefix), the base language and the installed languages, queries the environment and shows what would be created (`+`) or updated (`~`, with the old and new value).
  - Warnings: difference that cannot be applied (type, format, date behavior, owner, formula or not, image settings), reduction that may invalidate data (length, bounds, precision: applied anyway), custom option or column present in the environment but missing from the YAML, standard column described in the YAML, failed key index, N:N relationship missing from the YAML or linking other tables than those of the YAML.
  - Blocking errors: existing table (`LogicalName`) not found, lookup or N:N relationship target or global choice not found, unknown or not installed language.
- **`pp tables push`**: same plan, confirmation (`--yes` to skip it, required outside a terminal), then one line per item with its duration, then `PublishXml` of the affected tables and choices, then regeneration of these tables in the data sources of the canvas apps that use them. On failure, it stops; running it again skips what was already done.
- **`pp tables pull [table…]`**: see above. Shows each change of the YAML, asks for confirmation if there are removals, writes the files, then validates them.

Execution order of `push`: deletions (`--destructive`) → global choices → tables (with primary name column) → columns → lookups (1:N relationships) → N:N relationships → alternate keys → updates of existing items.

## Updates

A property missing from the YAML is worth its default: it is compared with this default. Exception: a missing label or description is never cleared.

| Item | Can be changed | Only reported |
|---|---|---|
| Table | `DisplayName`, `DisplayCollectionName`, `Description`, `IsAuditEnabled`, `ChangeTrackingEnabled`, `IsQuickCreateEnabled`, `EntityColor`, `HasNotes` and `HasActivities` (enabling only) | `OwnershipType`, disabling notes or activities |
| Custom column (and primary name) | `DisplayName`, `Description`, `RequiredLevel`, `IsAuditEnabled`, `MaxLength`, `AutoNumberFormat`, `MinValue`, `MaxValue`, `Precision`, `DefaultValue` (boolean), `DefaultFormValue` (choice) | type and formula column or not (recreated with `--destructive`), `FormatName`, `Format`, `DateTimeBehavior`, `PrecisionSource`, file and image settings |
| Standard column (`contact.firstname`…) | nothing | any described column |
| Lookup | like a column | `CascadeConfiguration`: applied on creation only, neither changed nor reported afterwards (the pull brings it back) |
| N:N relationship | nothing (creation only) | linked tables different from those of the YAML |
| Global choice | `DisplayName`, `Description`, options | options missing from the YAML |
| Options (local choice, global choice, Yes / No) | addition, label, description, color | options missing from the YAML (deleted with `--destructive`) |

Options: an existing option is matched by its `Value` if it is given in the YAML (that is what allows renaming it), otherwise by its label. A new option takes the next free value (highest existing value + 1). The order of the YAML does not matter: an option added in the middle of the list shifts nothing. When a choice is created, values stay `<option prefix> × 10000 + rank`.

## Destructive mode

`pp tables --destructive` (plan) and `pp tables push --destructive` align the environment with the YAML, deletions included, for the tables of the YAML and the items with the publisher's prefix:

- columns, lookups (through their 1:N relationship), N:N relationships, keys and options missing from the YAML: deleted;
- column whose type, or formula / plain nature, differs from the YAML: deleted then recreated (except the primary name, only reported).

The data of deleted or recreated columns is lost. The plan shows them (`-`), the push recalls them before confirmation. A table missing from the YAML is never deleted: that is done in the maker. Dataverse refuses a deletion as long as a component depends on it (form, view, formula, app): its message stops the push.

Without `--destructive`, these differences are warnings.

## YAML format

Property names and values of the Web API (`EntityMetadata`, `*AttributeMetadata`, `OneToManyRelationshipMetadata`, `ManyToManyRelationshipMetadata`, `EntityKeyMetadata`, `OptionSetMetadata`, checked in the v9.2 `$metadata`), with shortcuts expanded by pp:

| Shortcut | Sent to the API |
|---|---|
| `DisplayName: Project` | `{ LocalizedLabels: [{ Label, LanguageCode: <org language> }] }` |
| `DisplayName: { en: Project, fr: Projet }` | one `LocalizedLabel` per language |
| `SchemaName: Project` | `pptst_Project` (publisher prefix, unless already present) |
| `AttributeType: String` | `@odata.type: Microsoft.Dynamics.CRM.StringAttributeMetadata` |
| `RequiredLevel`, `IsAuditEnabled`, `FormatName`, `DateTimeBehavior` as a simple value | `{ Value: … }` |
| `Options: [A, B]` | local `OptionSet`, values `<option prefix>0000`, `0001`… |
| `GlobalOptionSet: Category` | link to the global choice (of the YAML or existing) |
| `TrueOption` / `FalseOption` (Boolean) | `BooleanOptionSetMetadata` (default Oui/Non, or Yes/No) |
| `AttributeType: Lookup` + `Targets` | generated 1:N relationship (`RelationshipSchemaName` and `CascadeConfiguration` optional) |
| `ManyToMany: [{ Target: contact }]` | N:N relationship, `Entity1` = the table, `Entity2` = the target, intersect table of the same name (`SchemaName` optional) |
| `LogicalName: account` (instead of `SchemaName`) | existing table: only columns, keys and N:N relationships are added to it |
| `Formula: pptst_name & "!"` | `SourceType: 3` + `FormulaDefinition`: formula column (Power Fx) |

References (`Targets`, `GlobalOptionSet`, `KeyAttributes`) target an item of the YAML first, by its name without prefix; otherwise an existing logical name.

Generated relationships: named `<prefix>_<table>_<column>_<target>` (e.g. `pptst_pptask_project_ppproject`), `RelationshipSchemaName` to force another name. N:N relationships: `<prefix>_<table>_<target>` (e.g. `pptst_project_contact`), `SchemaName` to force another name; an existing relationship is matched by its name, whichever side declares it.

Table-level properties: `DisplayCollectionName`, `Description`, `OwnershipType` (UserOwned, OrganizationOwned), `HasActivities`, `HasNotes`, `ChangeTrackingEnabled`, `IsAuditEnabled`, `IsQuickCreateEnabled`, `EntityColor` (all false or empty by default), `PrimaryName` (required; `RequiredLevel` ApplicationRequired by default, `MaxLength` 100), `Keys`, `ManyToMany`.

## Column types

| AttributeType | Options | Defaults |
|---|---|---|
| `String` | `MaxLength`, `FormatName` (Text, Email, Url, Phone, TextArea, TickerSymbol, Json, RichText), `AutoNumberFormat` (autonumbering, e.g. `PRJ-{SEQNUM:5}`, `{DATETIMEUTC:yyyyMMdd}-{RANDSTRING:4}-{SEQNUM:3}`; also on `PrimaryName`) | 100, Text, none |
| `Memo` | `MaxLength`, `FormatName` | 2000, TextArea |
| `Integer` | `MinValue`, `MaxValue`, `Format` (None, Duration, TimeZone, Language, Locale) | Int32 bounds, None |
| `Decimal` / `Double` | `MinValue`, `MaxValue`, `Precision` | ±100 billion, 2 |
| `Money` | `MinValue`, `MaxValue`, `Precision`, `PrecisionSource` | currency precision, or `Precision` if given |
| `DateTime` | `Format` (DateOnly, DateAndTime), `DateTimeBehavior` (UserLocal, DateOnly, TimeZoneIndependent) | DateAndTime, UserLocal |
| `Boolean` | `TrueOption`, `FalseOption`, `DefaultValue` | Yes / No, false |
| `Picklist` / `MultiSelectPicklist` | `Options` or `GlobalOptionSet`, `DefaultFormValue` | no default value |
| `Lookup` | `Targets` (one table), `RelationshipSchemaName`, `CascadeConfiguration` | Delete RemoveLink, the rest NoCascade |
| `File` | `MaxSizeInKB` | 32768 (32 MB) |
| `Image` | `MaxSizeInKB`, `CanStoreFullImage`, `IsPrimaryImage` | 10240, false; the first image of the table becomes the primary image |

Common: `SchemaName`, `DisplayName`, `Description`, `RequiredLevel` (None, Recommended, ApplicationRequired; default None), `IsAuditEnabled` (default true, false for lookups and formula columns), `Formula` (types `String`, `Integer`, `Decimal`, `Boolean`, `DateTime`; text limited to 4000 by Dataverse).

## Formula columns

`Formula` holds the Power Fx formula, which can then be changed like any property. Formula columns are created after the other columns and the lookups, which they can read.

- **Local validation**: by `pp tables plan` / `push`, before anything is sent, for new or changed formulas (`engine/fx/` engine, .NET runtime required as for [powerfx.md](powerfx.md)). An error blocks the plan. Columns typed from the environment and the YAML: table of the formula and related tables (two lookup levels; polymorphic lookups not typed). Rules from the Microsoft doc ([formula columns](https://learn.microsoft.com/power-apps/maker/data-platform/formula-columns), [types](https://learn.microsoft.com/power-apps/maker/data-platform/formula-column-data-types), [functions](https://learn.microsoft.com/power-platform/power-fx/formula-reference-formula-columns)):
  - Power Fx typing (names, argument types), type of the result compared with `AttributeType` (Float result refused for `Decimal`);
  - functions limited to the list of the doc;
  - no number, date, choice or boolean converted to text (`&`, interpolation, text functions, `Text`); `Text(number)` without format, format on a text, "." or "," in the format refused; `Text(Value(choice), "0")` allowed;
  - dates: user local time only with user local time (comparisons, `DateDiff`); no StartOfWeek argument to `WeekNum` and `Weekday`;
  - currency columns through `Decimal(column)`, except those of a related table and `_base` (refused); Email, TextArea, TickerSymbol, Url, Language, Duration, TimeZone columns refused;
  - 1,000 characters, literals within ±100,000,000,000, neither self-reference nor circular reference (same table).

  Dataverse validates again on push: an error stops the push on this column, with its message. Offline test: `node scripts/formula-columns-test.mjs`.
- **Stored form**: Dataverse accepts display names (`'Name' & 'Customer'.'Account Name'`) but stores logical names, lookups through their navigation property (`pptst_name & pptst_Customer.name`). `push` reports a formula stored in another form than the YAML's: copy it over (or `pp tables pull`), otherwise the next plan would see a difference. Write the stored form directly.
- The type of the result cannot change (refused by Dataverse). A plain column does not become a formula column, nor the reverse (only reported).
- `pull` brings back the formula; a formula column without a formula (created before `Formula`) is ignored, with a message. Without a formula, the solution can no longer be imported again (`Error while importing Formula fields`): write `Formula` in the YAML then `pp tables push`.
- In the solution, formulas are in `Entities/<table>/Formulas/<table>-FormulaDefinitions.yaml`.

## Scope

- Done: tables, columns of the types above (including file, image and formula), local and global choices, lookups, N:N relationships, alternate keys, additions to existing tables, non-destructive updates, multilingual labels, pull.
- Out of scope: N:N relationship settings (associated menus, labels), deletion of tables, forms and views (see [views-forms.md](views-forms.md)), calculated and rollup columns.

## Watch out

- Slow creation: from 1 to 45 s per item (a table with about fifteen columns: ~1 min 30).
- When creating a table, Dataverse ignores the length and required level of the primary name, `HasNotes` and `HasActivities`: `push` applies them right after, through a reread.
- A table just created can stay unfindable for a few seconds ("EntityMetadata … does not exist"): `push` reads it again every 3 s, for one minute at most, before moving on to its columns.
- The index of an alternate key is built in the background: `push` returns before; a failure shows up at the next `plan`.
- `pull`: the order of a key's columns is not compared (Dataverse returns them sorted); a key whose index is being built is not read; a key label missing from the environment does not clear the YAML's; the YAML is validated before being written.
- Completed standard tables (`contact`…): added to the solution without their subcomponents, with only the created columns.
- Corporate proxy inspecting TLS: Node also uses the system certificates.
- pac profile read directly from `%LOCALAPPDATA%\Microsoft\PowerAppsCLI\authprofiles_v2.json` (`pac auth who` can take 30 s); undocumented format, falls back on `pac auth who` if it changes.
- API details and pitfalls: `reference/docs/dataverse-web-api.md` (in French).
