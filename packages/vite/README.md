# @badag/vite

The Vite plugin for Badag.

```ts
import { badag } from "@badag/vite";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [badag()],
});
```

## Status

The plugin set is currently empty: the dashboard, API, and DAG discovery plugins were removed from this package, so `badag()` returns no plugins. Hosts can keep registering it, and the set can grow again without config changes.

## Install

```sh
bun add -d @badag/vite
```

`vite` is a peer dependency (`^8.0.0`). ESM-only, ships declaration files.

## Build

`@badag/vite` is a Bun workspace package bundled with Vite+ (`vp pack`). `bun run build` bundles `src/index.ts` and its declaration file. `bun run typecheck` checks the source.
