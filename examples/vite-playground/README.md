# @badag/vite-playground

Runnable Vite app that loads [`@badag/vite`](../../packages/vite) from the workspace. `badag()` currently registers no plugins; the example keeps the wiring so the plugin set is exercised as it grows.

## Run

From the repository root:

```sh
bun install
bun run build
bun run --cwd examples/vite-playground dev
```

`bun run build` builds the plugin package once; the dev script runs `vp dev`. Open <http://127.0.0.1:5173/>.

Change the port from the example directory:

```sh
cd examples/vite-playground
bun run dev -- --port 5174
```

## Files

- `vite.config.ts` — registers `badag()`.
- `src/main.ts` — host page entry loaded by `index.html`.

## Build

```sh
bun run --cwd examples/vite-playground build
```

Emits the host app bundle to `dist/assets/`.
