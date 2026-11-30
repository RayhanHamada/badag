import { cp, rm } from "node:fs/promises";

import { defineConfig } from "tsdown";
import type { UserConfig } from "tsdown";

const config: UserConfig = defineConfig({
    entry: ["src/index.ts"],
    format: ["esm"],
    dts: true,
    exports: true,
    hooks: {
        async "build:done"() {
            const source = "node_modules/@badag/dashboard/dist";
            const target = "dist/ui";

            await rm(target, { force: true, recursive: true });
            await cp(source, target, { recursive: true });
        },
    },
});

export default config;
