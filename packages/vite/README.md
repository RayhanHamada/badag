# @badag/vite

The Vite plugin for Badag. It is a valid plugin today: the factory returns a named plugin and sets `appType: "custom"` while build-time integration is still empty.

```ts
import { badag } from "@badag/vite";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [badag({})],
});
```

## Example

[`example/`](./example) is a runnable fixture that registers the plugin, builds the plugin package, and serves a page through Vite middleware. See [`example/README.md`](./example/README.md).

## Install

```sh
bun add -d @badag/vite
```

`vite` is a peer dependency (`^8.0.0`). ESM-only, ships declaration files.

## Build

`@badag/vite` is a Bun workspace package bundled with `tsdown`. `bun run build` emits `dist/`; `bun run typecheck` checks the source.
