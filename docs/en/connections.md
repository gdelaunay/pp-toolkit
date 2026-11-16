# Connection references (`pp connections`)

A **connection reference** is a solution component that points to a connector (Outlook, SharePoint, Dataverse…). Flows go through them for all their connectors. Canvas apps only use them for implicitly shared connections (SQL Server with SQL authentication…), not for Dataverse or OAuth connectors.

A **connection** holds the credentials of an account for a connector, in an environment. Each reference is linked to a connection of the environment: without it, an imported flow does not turn on.

- References are described in `connections.yaml`, versioned: they are the same in every environment.
- The link to a connection is not in the YAML: it depends on the environment, which is the source of truth. `pp connections` reads it, `pp connections link` writes it.

## Usage

```
pp connections                 # plan: references to create (+), update (~), and link state
pp connections push            # connections.yaml → solution in the environment
pp connections pull            # solution references → connections.yaml
pp connections link [ref…]     # links the references to a connection, existing or created
```

`--env` picks the environment (default: dev). `--yes` without confirmation, `--destructive` also deletes from the environment the solution references missing from the YAML (publisher prefix only).

## Format

`pp init` creates `connections.yaml` from `templates/connections/exemple.en.yaml`: empty list, examples in comments.

```yaml
# connections.yaml
ConnectionReferences:
  - Name: Outlook                  # logical name without prefix: pptst_outlook
    Connector: shared_office365
    DisplayName: Outlook (reminders) # default: Name
    Description: Reminder emails
  - Name: Dataverse
    Connector: shared_commondataserviceforapps
```

Schema: `reference/schemas/connections.schema.yaml` (mapped to `connections.yaml` in Zed), checked by the `connections-schema` validator. Connector name: the one from `pa connector list` or from the connector URL in the maker (`shared_…`).

The connector of an existing reference cannot change: changing it requires a new reference (another name).

## Linking

`pp connections link` goes through the references of the YAML that are not linked or whose connection is in error (or the named ones), and offers for each one:

- an existing connection of the environment for this connector;
- a new connection under the active pa account;
- a new connection under another account (service account): `pa auth login` adds it, the connection is created under this account, then the active account is restored.

Connections are read and created with the Power Apps CLI (`pa`, npm dependency of the toolkit), signed in with `pa auth login`. Creating one often requires signing in in the browser (OAuth).

A connection belongs to the account that created it. To turn a flow on, its owner must own the connections of its references, or have them shared.

## Scope

- Done: creation, update and deletion (`--destructive`) of references, pull, linking to an existing connection or one created with `pa` (including under another account).
- Out of scope: changing the connector of an existing reference (a new reference is needed), managing the connections themselves (sharing, deletion).
