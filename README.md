<!-- Logo lives at ./logo.png beside this README. -->
<p align="center">
  <img src="./logo.png" alt="Badag logo" width="180" />
</p>

<h1 align="center">Badag</h1>

<p align="center">
  <strong>Strongly-typed DAG definitions.</strong><br />
  Author with a dialect. Compile later.
</p>

<p align="center">
  <img alt="Tests" src="https://img.shields.io/github/actions/workflow/status/RayhanHamada/badag/ci.yml?label=tests" />
  <img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" />
  <img alt="ESM only" src="https://img.shields.io/badge/module-ESM-F9A03C" />
  <img alt="MIT license" src="https://img.shields.io/badge/MIT-license-blue" />
</p>

Badag is a TypeScript SDK for authoring task graphs. The first dialect is Airflow-inspired. The SDK captures a logical DAG definition — a name, an optional description, and wiring expressions — and stops there.

> **The graph is data. Code is keyed by node.**

## Install

```sh
bun add @badag/sdk
```

ESM-only and ships declaration files. The public surface is authoring-only: `dag`, the Airflow presets, and trigger-rule constants.

## Quick start

A daily pricing job: wait for the vendor drop, extract prices, route by region, and publish after the selected region finishes.

```mermaid
graph LR
    S["source-ready<br/>sensor"] --> X["extract<br/>task"]
    X --> R["route<br/>branch"]
    R --> U["us<br/>task"]
    R --> E["eu<br/>task"]
    U --> P["publish<br/>task"]
    E --> P
```

```ts
import { branch, dag, sensor, task } from "@badag/sdk";

const sourceReady = sensor("source-ready", {
    predicate: () => true,
    pokeIntervalMs: 60_000,
});
const extract = task("extract", {
    run: async () => [
        { region: "us", price: 120 },
        { region: "eu", price: 110 },
    ],
});
const route = branch("route", {
    branches: ["us", "eu"] as const,
    choose: () => (process.env.REGION === "eu" ? "eu" : "us"),
});
const us = task("us", { run: () => "priced US" });
const eu = task("eu", { run: () => "priced EU" });
const publish = task("publish", {
    triggerRule: "none_failed_min_one_success",
    run: () => "published",
});

const pricing = dag(
    {
        name: "daily-pricing",
        description: "Price the daily vendor drop per region.",
    },
    ($) => [
        $`${sourceReady} >> ${extract} >> ${route}`,
        $`${route} >> ${[us, eu]}`,
        $`${[us, eu]} >> ${publish}`,
    ]
);
```

`pricing` is a `DagDefinition`:

```ts
pricing.name; // "daily-pricing"
pricing.description; // "Price the daily vendor drop per region."
pricing.expressions.length; // 3
```

`dag` captures each expression verbatim. It does not parse the operators, register tasks, validate the graph, or compile a spec.

## Expressions

The second argument receives a tagged-template function. Return one expression or an array:

```ts
dag({ name: "etl" }, ($) => $`${extract} >> ${load}`);

dag({ name: "etl" }, ($) => [
    $`${source} >> ${extract}`,
    $`${extract} >> ${load}`,
]);
```

Airflow notation is preserved for the compiler:

- `a >> b` makes `b` downstream of `a`.
- `a << b` makes `b` upstream of `a`.
- `[a, b]` is a group; the compiler expands every endpoint.

An edge out of a router will carry the target node's key as its route label. The compiler owns that interpretation; `dag` only records the expression.

## Presets

Every preset accepts `description`, `config`, and `triggerRule`; `task` also accepts `output`. No preset declares an input schema: callbacks receive only their node key.

| Preset | Role | Config | Notes |
| --- | --- | --- | --- |
| `task` | compute | — | the work |
| `branch` | router | `branches` | selects route labels |
| `sensor` | waiter | `pokeIntervalMs` | predicate and interval |
| `delay` | waiter | `durationMs` | fixed wait |
| `shortCircuit` | router | `branches: ["run","skip"]` | two fixed labels |
| `trigger` | compute | `dagId`, `waitForCompletion` | targets another DAG |

`role` is config, not a node type. `triggerRule` and `retries` are stored for a future runtime; the SDK does not interpret them.

## Scope

The SDK is authoring-only today. It does not register tasks, parse or validate expressions, check graph findings, compile a spec, execute a DAG, or persist anything.

The internal graph stack already models the next stages: a frozen `GraphSpec`, implementations keyed by node, structural and dialect findings, and content revisions. Those stages are not exposed through `@badag/sdk` yet.

## Packages

| Package                  | Role                                            |
| ------------------------ | ----------------------------------------------- |
| `@badag/sdk`             | published authoring API                         |
| `@badag/engine`          | execution engine                                |
| `@badag/core`            | internal graph model, spec, builder, and checks |
| `@badag/dialect-airflow` | internal Airflow presets and notation           |
| `@badag/db-schema`       | internal persistence schema                     |
| `@badag/vite`            | published Vite plugin serving the dashboard     |
| `@badag/dashboard`       | private dashboard app built into the plugin     |

## Status

Pre-release (`0.0.0`). `@badag/sdk` and `@badag/vite` are published; the other packages are source-only. Airflow is the only dialect. The SDK describes DAGs only; compilation and execution remain later stages.
