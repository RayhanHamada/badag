import { defineConfig } from "vite";

import { badag } from "../src/index.ts";

export default defineConfig({
    plugins: [badag()],
});
