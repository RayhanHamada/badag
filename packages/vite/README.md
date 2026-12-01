# @badag/vite

The Vite plugin for Badag. It mounts the prebuilt [`@badag/local-dashboard`](../local-dashboard) at `/` by default and the Badag API at `/api` in the dev and preview servers.

```ts
import { badag } from "@badag/vite";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [badag()],
});
```

Set `prefix` to mount the dashboard somewhere else:

```ts
badag({ prefix: "/badag" });
```

The Badag API follows the same prefix, at `${prefix}/api`. With the defaults:

- `POST /api/echo` — example endpoint.
- `GET /api/docs` — Scalar API reference.
- `GET /api/openapi.json` — OpenAPI document.

Run `vite dev`, open <http://localhost:5173/>, and the dashboard loads as a static SPA. With a custom prefix, open that prefix instead. The dashboard uses browser history: `/activity` is a dashboard page by default, and any unmatched path under the prefix falls back to the dashboard's `index.html`.

## How it works

The dashboard is built ahead of time and copied into this package at `dist/ui`. The plugin serves that directory through oRPC's Node adapter with [`StaticFileHandlerPlugin`](https://orpc.dev/docs/plugins/static-file) for both `configureServer` and `configurePreviewServer`:

- The configured `prefix` and `prefix/` serve the dashboard entry.
- Files under `prefix/assets/` are served with immutable cache headers.
- Extensionless paths under `prefix/` serve `index.html`; missing files return `404`.

The dashboard build uses relative asset URLs; the UI handler injects a `<base>` element pointing at the prefix, so one prebuilt dashboard serves any mount path.

The Badag API is mounted at `prefix/api` before the UI middleware, so API routes are not swallowed by the dashboard fallback. `src/plugins/api/` defines the oRPC contracts and routes, then adapts its fetch handler to Connect and serves the OpenAPI reference.

The two plugins share one `PluginContext` instance from `src/context.ts`; it carries the mount prefix and the dashboard directory. `badag()` constructs it once and passes the same instance to both plugins, so they receive the same configuration without module-level state.

The UI handler is an oRPC `RPCHandler` with an empty router; a routing interceptor handles the SPA entry, base injection, and cache policy, while the static plugin serves files. The API adapter uses `@hono/node-server`. Requests outside the UI route pass through to the host app untouched.

The middleware is installed before Vite's HTML fallback, so it takes precedence over the host app's routes.

The dashboard-serving code lives in `src/plugins/ui/`: `route.ts` owns the UI route, `handler.ts` builds the oRPC handler, `serve.ts` adapts it to Vite middleware, and `plugin.ts` wires it into the dev and preview servers. `src/index.ts` only composes the plugins.

## DAG discovery

In `vite dev`, the plugin bundles the DAG entries with Vite's build API, writes the bundle to `.badag`, and evaluates each entry chunk to record the definitions it exports.

Entries come from the Vite config's `input` field, either at the top level or on the `ssr` environment. Each string, array element, or object value is a glob resolved against the project root. When `input` is unset or empty, the plugin scans `src/dags/*.{ts,js}`:

```ts
export default defineConfig({
    environments: {
        ssr: { input: "src/dags/*.{ts,js}" },
    },
    plugins: [badag()],
});
```

Glob expansion uses `node:fs`'s `globSync`, so braces, `*`, and `**` work.

A DAG module must export its definitions as values, not factories:

```ts
// src/dags/pricing.ts
import { dag, task } from "@badag/sdk";

const extract = task("extract", { run: () => 42 });
const load = task("load", { run: () => "stored" });

export const pricing = dag(
    { name: "pricing" },
    ($) => $`${extract} >> ${load}`
);
```

Any exported value shaped like a `DagDefinition` (`name` string plus `expressions` array) is collected; other exports are ignored. Evaluation goes through Vite, so TypeScript, path aliases, and workspace imports resolve exactly as they do for the rest of the host app.

The bundle is built with `preserveEntrySignatures: "strict"`, so every entry chunk keeps the exports its source declares instead of being tree-shaken as an application entry. Each build empties `.badag`, so it always holds the current bundle.

The bundle is built and evaluated at server startup. HMR drives the rest: when an entry or a module inlined into the bundle changes, the plugin rebuilds the bundle, evaluates the new chunks, and reports the new definitions. A `create` or `delete` rescan the input patterns so new entries are bundled and removed ones are dropped. A module that fails to bundle or evaluate is logged while the previous definitions stay usable. Each build logs the bundle directory and the DAG names it found, and the definitions are published on `PluginContext.dags` for the other Badag plugins.

## Playground

[`examples/vite-playground`](../../examples/vite-playground) is a runnable Vite app that registers the plugin with an explicit `/__badag` prefix, serves a playground page at `/`, mounts this dashboard under that prefix, and keeps one example DAG in `src/dags`. See its [README](../../examples/vite-playground/README.md).

## Install

```sh
bun add -d @badag/vite
```

`vite` is a peer dependency (`^8.0.0`). ESM-only, ships declaration files and the prebuilt dashboard.

## Build

`@badag/vite` is a Bun workspace package bundled with Vite+ (`vp pack`). `bun run build` runs the build scripts through Vite Task, then a build hook copies `packages/local-dashboard/dist` into `dist/ui`. In the workspace, `bun run build` at the root builds the dashboard first; standalone in `packages/vite`, run the dashboard build before the plugin build. `bun run typecheck` checks the source.
