import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { redact as viteRedact } from "@tanstack/redact/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

const config = defineConfig({
    resolve: { tsconfigPaths: true },
    environments: {
        client: { build: { sourcemap: false } },
        ssr: { build: { rolldownOptions: { input: "./src/server.ts" } } },
    },
    plugins: [
        devtools(),
        tanstackStart(),
        tailwindcss(),
        viteReact(),
        viteRedact(),
        nitro(),
    ],
});

export default config;
