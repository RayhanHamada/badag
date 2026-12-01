import { cp, rm } from "node:fs/promises";

import { defineConfig } from "tsdown";

export default defineConfig({
    entry: ["src/index.ts"],
    format: ["esm"],
    dts: { generator: "oxc" },
    exports: true,
    hooks: {
        async "build:done"() {
            const source = "node_modules/@badag/local-dashboard/dist";
            const target = "dist/ui";

            await rm(target, { force: true, recursive: true });
            await cp(source, target, { recursive: true });
        },
    },
});
