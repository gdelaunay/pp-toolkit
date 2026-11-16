# Environment variables (`pp variables`)

An environment variable has two parts:

- the **definition** (name, type, default value), a solution component: it is deployed with it;
- the **value**, specific to an environment: it overrides the default.

The toolkit is for development: `pp variables` manages the definitions and the value of the targeted environment (dev). In test and production, values are provided at deployment by Microsoft ALM (pipelines, deployment settings).

The value stays outside the solution: otherwise the dev value would be deployed everywhere. `pp variables` creates it outside the solution, and removes it from the solution if it was added there (by the maker, for example).

## Usage

```
pp variables           # plan: variables and values to create (+), update (~), delete (-)
pp variables push      # variables.yaml → solution and values in the environment
pp variables pull      # solution variables and environment values → variables.yaml
```

`--env` picks the environment (default: dev). `--yes` without confirmation, `--destructive` also deletes the solution variables missing from the YAML (publisher prefix only) and the values without `Value`.

## Format

`pp init` creates `variables.yaml` from `templates/variables/exemple.en.yaml`: empty list, examples in comments.

```yaml
# variables.yaml
EnvironmentVariables:
  - Name: ApiUrl                   # schema name without prefix: pptst_ApiUrl
    Type: String                   # String, Number, Boolean, JSON, Secret
    DisplayName: API URL           # default: Name
    Description: Base of the calls
    Default: https://api.example.com
    Value: https://api-dev.example.com
```

Schema: `reference/schemas/variables.schema.yaml` (mapped to `variables.yaml` in Zed), checked by the `variables-schema` validator. `Default` and `Value` follow the type: number, boolean, object or text for JSON.

- The type of an existing variable cannot change: changing it requires a new variable (another name).
- `Secret`: the value is the reference of the Azure Key Vault secret (`/subscriptions/…/vaults/…/secrets/…`), never the secret itself.
- The data source type (site, SharePoint list…) is not supported.

## Scope

- Done: definitions (creation, update, deletion with `--destructive`), value of the targeted environment (outside the solution), pull.
- Out of scope: changing the type of an existing variable (a new variable is needed), data source type, values of other environments (provided by ALM at deployment).
