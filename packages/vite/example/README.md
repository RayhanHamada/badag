# @badag/vite example

Minimal Vite project that loads the `@badag/vite` plugin from `../src`.

This directory is intentionally not a Bun workspace package: it has a `package.json` only for its own scripts and tooling configuration. The plugin is imported from source so no extra workspace install is needed.

## Run

From the repository root:

```sh
bun run --cwd packages/vite/example dev
```

`dev` builds `@badag/vite` first, then starts the example at <http://127.0.0.1:5173/>. Open a different port with `PORT=5174`.

## Why a custom server

`badag()` sets `appType: "custom"`, so Vite does not install its HTML middlewares. `src/server.ts` mounts `vite.middlewares` on a Node HTTP server and serves `index.html` through `vite.transformIndexHtml` itself.

## Files

- `vite.config.ts` — registers `badag({})`.
- `src/main.ts` — client entry rendered in `index.html`.
- `src/server.ts` — development server integration for `appType: "custom"`.

## Build

```sh
bun run --cwd packages/vite/example build
```

Emits the production client bundle to `dist/`.
