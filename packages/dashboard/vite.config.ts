import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { themeInitScript } from "./src/lib/theme.ts";

// Must match UI_ROUTE in @badag/vite, which serves this build at that prefix.
const UI_BASE = "/__badag/";

const config = defineConfig({
    base: UI_BASE,
    resolve: { tsconfigPaths: true },
    environments: {
        client: { build: { sourcemap: false } },
    },
    plugins: [
        {
            name: "badag-theme-init",
            transformIndexHtml: {
                order: "pre",
                handler: (html) => ({
                    html,
                    tags: [
                        {
                            children: themeInitScript,
                            injectTo: "head-prepend",
                            tag: "script",
                        },
                    ],
                }),
            },
        },
        devtools(),
        tanstackRouter({ autoCodeSplitting: true, target: "react" }),
        tailwindcss(),
        viteReact(),
    ],
});

export default config;
