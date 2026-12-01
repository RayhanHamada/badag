# @badag/vite-playground

Runnable Vite app that loads [`@badag/vite`](../../packages/vite) from the workspace with a custom `/__badag` prefix. Vite serves the playground page at `/`, and the plugin middleware serves the dashboard at `/__badag` plus the Badag API at `/__badag/api`.

## Run

From the repository root:

```sh
bun install
bun run --cwd examples/vite-playground build:plugin
bun run --cwd examples/vite-playground dev
```

`build:plugin` builds the dashboard and the plugin package once; the dev script is plain `vite dev`. Open <http://127.0.0.1:5173/> for the playground page, <http://127.0.0.1:5173/__badag> for the dashboard, and <http://127.0.0.1:5173/__badag/api/docs> for the API reference.

You can also run Vite directly in this directory after the plugin build:

```sh
cd examples/vite-playground
bunx vite dev
```

Use `bunx vite dev --port 5174` to change the port.

## Files

- `vite.config.ts` — registers `badag({ prefix: "/__badag" })` from the workspace package.
- `src/main.ts` — client entry rendered in `index.html`.
- `src/dags/pricing.ts` — example DAG; on `vite dev` the plugin bundles it into `.badag` and logs the definition it exports.

## Build

```sh
bun run --cwd examples/vite-playground build
```

Emits the playground's static client bundle to `dist/`.
