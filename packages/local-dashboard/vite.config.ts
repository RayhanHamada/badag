import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

import { themeInitScript } from "./src/lib/theme.ts";

// Relative assets let one build serve from any mount prefix; a host can set
// <base href> in the document when it mounts under a subpath.
const UI_BASE = "./";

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
