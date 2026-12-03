import { bindings, defineConfig, defineWorker, exports } from "cf/config";

import * as entrypoint from "./src/server" with { type: "cf-worker" };

const WORKER_NAME = "badag-engine";
const DO_NAME = "DoActor";

const worker = defineWorker({
    entrypoint,
    name: WORKER_NAME,
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    env: {
        MY_DO: bindings.durableObject({
            worker: WORKER_NAME,
            exportName: DO_NAME,
        }),
    },
    exports: {
        [DO_NAME]: exports.durableObject({ storage: "sqlite" }),
    },
});

export default defineConfig({ worker });
