# @badag/vite

The Vite plugin for Badag. It mounts the prebuilt [`@badag/dashboard`](../dashboard) at `/__badag` in the dev and preview servers.

```ts
import { badag } from "@badag/vite";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [badag()],
});
```

Run `vite dev`, open <http://localhost:5173/__badag>, and the dashboard loads as a static SPA. The dashboard uses browser history: `/__badag/activity` is a dashboard page, and any unmatched path under `/__badag` falls back to the dashboard's `index.html`.

## How it works

The dashboard is built ahead of time and copied into this package at `dist/ui`. The plugin's [Hono](https://hono.dev/) app serves that directory for both `configureServer` and `configurePreviewServer`:

- `/__badag` and `/__badag/` serve the dashboard entry.
- Files under `/__badag/assets/` are served with immutable cache headers.
- Any other path under `/__badag/` serves `index.html`.

The Hono app handles routing and responses; `@hono/node-server` adapts it to Vite's Connect middleware. Requests outside the UI route pass through to the host app untouched.

The middleware is installed before Vite's HTML fallback, so it takes precedence over the host app's routes.

The dashboard-serving code lives in `src/ui/`: `route.ts` owns the UI route, `app.ts` defines the Hono routes, `serve.ts` adapts Hono to Vite middleware, and `plugin.ts` wires it into the dev and preview servers. `src/index.ts` only composes the plugin.

## Playground

[`examples/vite-playground`](../../examples/vite-playground) is a runnable Vite app that registers the plugin, serves a page, and mounts this dashboard at `/__badag`. See its [README](../../examples/vite-playground/README.md).

## Install

```sh
bun add -d @badag/vite
```

`vite` is a peer dependency (`^8.0.0`). ESM-only, ships declaration files and the prebuilt dashboard.

## Build

`@badag/vite` is a Bun workspace package bundled with `tsdown`. `bun run build` runs `tsdown`, then copies `packages/dashboard/dist` into `dist/ui`. In the workspace, Turbo builds the dashboard first; standalone in `packages/vite`, run the dashboard build before the plugin build. `bun run typecheck` checks the source.
