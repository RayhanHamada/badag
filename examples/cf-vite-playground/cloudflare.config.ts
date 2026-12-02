import { bindings, defineConfig } from "cf/config";

import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
    worker: {
        name: "cf-vite-playground",
        compatibilityDate: "2026-11-27",
        entrypoint,
        env: {
            WORLD: bindings.text("World"),
        },
    },
});
