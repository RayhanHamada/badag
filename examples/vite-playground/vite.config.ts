import { globSync } from "node:fs";

import { badag } from "@badag/vite";
import { defineConfig } from "vite-plus";

export default defineConfig(async () => ({
    input: globSync("src/dags/*.ts"),
    plugins: [badag()],
}));
