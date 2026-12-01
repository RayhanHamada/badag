import { defineConfig } from "vite-plus";

export default defineConfig({
    test: {
        reporters: ["default", "junit"],
        outputFile: {
            junit: "reports/vitest-junit.xml",
        },
    },
});
