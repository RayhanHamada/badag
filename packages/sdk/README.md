# @badag/sdk

Thin Airflow authoring API for Badag. `dag` returns a logical DAG definition; it does not register tasks, validate, check, or compile.

## Install

```sh
bun add @badag/sdk
```

ESM-only, ships declaration files.

## Usage

```ts
import { dag, task } from "@badag/sdk";

const extract = task("extract", { run: () => 42 });
const load = task("load", { run: () => "stored" });

const etl = dag(
    { name: "etl", description: "Extract and load the warehouse" },
    ($) => $`${extract} >> ${load}`
);
```

`etl` is a frozen `DagDefinition`:

```ts
interface DagDefinition {
    readonly name: string;
    readonly description?: string;
    readonly expressions: readonly AirflowExpression[];
}
```

The definition is inert. A later compiler consumes its expressions to register tasks, validate, and compile.

## API

```ts
dag(options: DagOptions, expression: DagExpression): DagDefinition
```

- `options.name` is required; `options.description` is optional.
- `expression` receives a tagged-template function.
- Return one expression or an array of expressions.

```ts
dag({ name: "etl" }, ($) => $`${extract} >> ${load}`);

dag({ name: "etl" }, ($) => [
    $`${source} >> ${extract}`,
    $`${extract} >> ${load}`,
]);
```

Each `$` call captures one expression's template segments and interpolated task definitions verbatim. It does not parse the operators or touch a builder. Malformed wiring is captured too and left for the compiler to reject.

Airflow notation:

- `a >> b` — `b` is downstream of `a`.
- `a << b` — `b` is upstream of `a`.
- `[a, b]` — a group; the compiler expands every endpoint.

## Presets

| Preset | Role | Config | Notes |
| --- | --- | --- | --- |
| `task` | compute | — | the work |
| `branch` | router | `branches` | selects route labels |
| `sensor` | waiter | `pokeIntervalMs` | predicate and interval |
| `delay` | waiter | `durationMs` | fixed wait |
| `shortCircuit` | router | `branches: ["run","skip"]` | two fixed labels |
| `trigger` | compute | `dagId`, `waitForCompletion` | targets another DAG |

Every preset accepts `description`, `config`, and `triggerRule`; `task` also accepts `output`. No preset declares an input schema: callbacks receive only their node key.

## Exports

| Export | Summary |
| --- | --- |
| `dag` | Capture DAG metadata and Airflow wiring expressions |
| `task`, `branch`, `sensor`, `delay`, `shortCircuit`, `trigger` | Airflow authoring presets |
| `TRIGGER_RULE_ENUM`, `DEFAULT_TRIGGER_RULE` | Activation-policy names accepted by presets |

Type exports cover `DagDefinition`, `DagOptions`, `DagExpression`, `AirflowExpression`, and the preset option/config types.

## Scope

The SDK does not register tasks, parse expressions, validate, check findings, compile a spec, execute, or persist. Those stages live in the internal graph stack and are not exposed here yet.

## Development

```sh
bun run build
bun run test
bun run typecheck
```
