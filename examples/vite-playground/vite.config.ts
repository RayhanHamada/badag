import { globSync } from "node:fs";

import { badag } from "@badag/vite";
import { defineConfig } from "vite";

export default defineConfig(async () => ({
    input: globSync("src/dags/*.ts"),
    plugins: [badag()],
}));
