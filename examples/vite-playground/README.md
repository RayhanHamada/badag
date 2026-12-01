# @badag/vite-playground

Runnable Vite app that loads [`@badag/vite`](../../packages/vite) from the workspace and uses its default mount prefix. Vite+ serves the dashboard at `/` and the Badag API at `/api`.

## Run

From the repository root:

```sh
bun install
bun run build
bun run --cwd examples/vite-playground dev
```

`bun run build` builds the dashboard and the plugin package once; the dev script runs `vp dev`. Open <http://127.0.0.1:5173/> for the dashboard and <http://127.0.0.1:5173/api/docs> for the API reference.

Change the port from the example directory:

```sh
cd examples/vite-playground
bun run dev -- --port 5174
```

## Files

- `vite.config.ts` — registers `badag()` and sets the DAG entry input.
- `src/dags/pricing.ts` — example DAG; on `vp dev` the plugin bundles it into `.badag` and logs the definition it exports.

## Build

```sh
bun run --cwd examples/vite-playground build
```

Emits the bundled DAG entries to `dist/assets/`.
