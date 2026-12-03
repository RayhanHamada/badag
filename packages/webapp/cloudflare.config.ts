import { defineConfig, defineWorker } from "cf/config";

import * as entrypoint from "./src/index" with { type: "cf-worker" };

const worker = defineWorker({
    name: "badag-web-app",
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
});

export default defineConfig({
    worker,
});
