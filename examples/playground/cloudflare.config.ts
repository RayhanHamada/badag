import { bindings, defineConfig, defineWorker } from "cf/config";

import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export const worker = defineWorker({
    entrypoint,
    name: "playground",
    compatibilityDate: "2026-11-27",
    env: { WORLD: bindings.text("World") },
});

export default defineConfig({ worker });
