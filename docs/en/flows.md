# Power Automate flows (`pp flows`)

The solution's cloud flows are in `solutions/<solution>/src/Workflows/`: `<Name>-<GUID>.json` (definition, source of truth) and `.json.data.xml` (metadata). `pp pull` extracts them, `pp push` imports them, `pp validate` checks them (`flows-schema` validator). The designer can still be used: nothing is lost in the round trip.

## Usage

```
pp flows                       # state of each flow in the environment, references not ready
pp flows new <Name> [--template manual|schedule|dataverse]
pp flows activate [Name…]      # default: all flows that are off
pp push --activate             # imports, then turns on the flows that are off
pp flows connectors refresh    # list of the environment's connectors → connectors/_list.json
pp flows connectors get <shared_x…>   # operations of a connector → connectors/<name>.json
```

`--env` picks the environment (default: dev). `pp check` also shows the state of the flows. `pp validate --file <flow>.json` (or its `.json.data.xml`) only validates this flow.

## Writing a flow

The JSON of `Workflows/` is written directly (the `.data.xml` does not change). References, offline:

| Need | Where |
|---|---|
| Name of a connector (`shared_x`) | `connectors.json` in `reference/flows/` (toolkit installation), or the project's `connectors/_list.json` |
| Operations of a connector: `operationId`, parameters (flattened path, required, `advanced`), response fields | The project's `connectors/<name>.json`, otherwise the one in `reference/flows/` (toolkit installation) for common connectors (`pp flows connectors get <name>` if missing) |
| Built-ins (`If`, `Foreach`, `Until`, `Switch`, `Scope`, variables, `Compose`, `ParseJson`, `Select`, `Http`…): inputs | `builtins.json` in `reference/flows/` (toolkit installation) |
| Expression functions and signatures | `functions.json` in `reference/flows/` (toolkit installation) |

Syntax:

- Actions in `definition.actions`, indexed by their name (`Send_an_email`, without spaces), which is used by references.
- Order: `runAfter: { "Previous_action": ["Succeeded"] }`; `{}` = first action of its level. Statuses: `Succeeded`, `Failed`, `Skipped`, `TimedOut` (error handling: `["Failed", "TimedOut"]`).
- Nesting: `actions` of an `If`, `Foreach`, `Until`, `Scope`; `else.actions` of an `If`; `cases.<name>.actions` and `default.actions` of a `Switch`.
- Expressions: `"@expr"` (typed value), `"text @{expr}"` (string), `"@@"` (literal `@`). Strings `'…'` (`''` escapes), access `?['field']`, no operators (`equals()`, `add()`, `and()`…).
- Values: `triggerBody()`, `body('Action')`, `outputs('Action')`, `items('Loop')` in a `Foreach`, `variables('v')` (`InitializeVariable` at root).

```json
"Condition": {
  "type": "If",
  "expression": { "and": [{ "equals": ["@triggerBody()?['status']", "ok"] }] },
  "actions": { … },
  "else": { "actions": { … } },
  "runAfter": { "Send_an_email": ["Succeeded"] }
}
```

Loop: write → `pp validate --file <flow>.json` → `pp push --activate` → trigger and read the run in the portal. After a change in the designer: `pp pull`.

## Format

- `properties.connectionReferences` is indexed by a local key (the `connectionName` of `inputs.host`) that points to the reference (`connectionReferenceLogicalName`), described in `connections.yaml`.
- Connector action: `type: OpenApiConnection` (triggers: `OpenApiConnectionWebhook`, `OpenApiConnectionNotification`), `inputs.host` (`apiId`, `connectionName`, `operationId`), `inputs.parameters` flattened according to the swagger (`emailMessage/To`, `item/<column>`), `authentication: "@parameters('$authentication')"`.
- Dataverse lookup: `item/<NavigationName>@odata.bind` = `/<entityset>(<id>)`.
- Child flow: `type: Workflow`, `inputs.host.workflowReferenceName` = GUID of the called flow.
- `runAfter` statuses can be uppercase (`SUCCEEDED`): case does not matter.
- Metadata in `<Name>-<GUID>.json.data.xml` (`Category` 5 = modern flow), not in `customizations.xml`; the flow is declared by a `RootComponent type="29"` in `Other/Solution.xml`.

## Creating a flow

`pp flows new` copies `templates/flows/<template>.json`, writes both files in `Workflows/` and declares the flow in `Other/Solution.xml`. Offline.

| Template | Trigger |
|---|---|
| `manual` (default) | button (`Request`/`Button`) |
| `schedule` | `Recurrence`, every day |
| `dataverse` | row added (`SubscribeWebhookTrigger`), `account` table to adapt |

The `dataverse` template uses the reference of `connections.yaml` on `shared_commondataserviceforapps`, or adds it there (`Name: Dataverse`). Then: `pp connections push` and `pp connections link`, then `pp push`.

## Turning on

An imported flow can stay off as long as its connection references are not linked. `pp flows activate` first checks each reference used (exists in the environment, linked to an active connection, see [connections.md](connections.md)), then turns the flow on. On failure, the engine's message is shown as is: it usually names the faulty action or connection. The flow's owner must own the connections or have them shared.

## Connectors

To write a connector action, you need its `operationId` and its parameters. `pp flows connectors get shared_office365` fetches the connector's swagger from the environment and keeps, per operation: summary, parameters flattened as in the flow JSON (`emailMessage/To`), required ones, types, enums, visibility (`advanced`, `internal`), deprecation and response fields. Parameters defined by the environment (columns of a Dataverse table under `item/`) are listed in `dynamic`: their content is not checked.

The list of connectors (name, display name, publisher, tier) ships with the toolkit (`reference/flows/connectors.json` in the installation) and is used to choose the connector. `pp flows connectors refresh` writes the environment's list to the project's `connectors/_list.json`, which then replaces it. The sheets of common connectors ship too (Dataverse, Office 365 Outlook, Mail, SharePoint, Teams, Office 365 Users, OneDrive for Business, Approvals). The others are written to the project's `connectors/`, to be versioned: validation gives the same result for everyone, CI included, and a sheet only changes through a `get`. A project sheet takes precedence over the shipped one. They are read offline. `pp push` and `pp flows` fetch the missing sheets of the connectors used by the solution's flows by themselves; `pp validate`, offline, only adds a note. Any connector visible in the environment works, third-party ones included; custom connectors, whose swagger is specific to the environment, are not supported. For a third-party connector without an environment at hand: [microsoft/PowerPlatformConnectors](https://github.com/microsoft/PowerPlatformConnectors) (swagger of each certified connector) or the [connector reference](https://learn.microsoft.com/connectors/connector-reference/).

API used (not publicly documented, subject to change; az token for `https://service.powerapps.com/`): `GET https://api.powerapps.com/providers/Microsoft.PowerApps/apis[/<name>]?api-version=2016-11-01&$filter=environment eq '<envId>'`, swagger in `properties.swagger`.

## Validation (`flows-schema`)

- Structure: one trigger, known types, built-in inputs matching their manifest, `case` values of a `Switch` (string or number, no duplicates).
- Graph: `runAfter` to an action of the same level, valid statuses, no cycle, unique names.
- Expressions: syntax, known functions and arity, `body('X')`/`outputs('X')` on an action that has already run, `items()` in a `Foreach`, `variables()` initialized at root, `parameters()` declared.
- Connections: `connectionName` declared, reference present in `connections.yaml` (compared without prefix), same connector.
- Child flows: called flow present in the solution.
- Connector operations (if the sheet exists, shipped or in `connectors/<name>.json`, otherwise a note gives the `get` command): known `operationId`, deprecated or internal (warning), required parameters present, no unknown parameter (with suggestion), `body('X')?['field']` present in the response (warning). Connector missing from the list and without a sheet: warning.

## Scope

- Done: flow state, creation from templates (manual, schedule, dataverse), turning on after checking references, connector sheets, offline validation, import by `pp push`.
- Out of scope: triggering and monitoring runs (portal), graphical editing (maker designer; changes are brought back by `pp pull`).
