import { badag } from "@badag/vite";
import { defineConfig } from "vite";
import type { UserConfig } from "vite";

const config: UserConfig = defineConfig({
    plugins: [badag({ prefix: "/__badag" })],
});

export default config;
