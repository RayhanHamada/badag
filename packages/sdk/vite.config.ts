import { defineConfig } from "vite-plus";

export default defineConfig({
    pack: {
        // The internal packages are source-only, so the SDK inlines them into the
        // published bundle instead of publishing them as runtime dependencies.
        deps: {
            alwaysBundle: ["@badag/dialect-airflow", "@badag/core"],
            onlyBundle: ["@standard-schema/spec"],
        },
        dts: { generator: "oxc" },
        exports: true,
    },

    test: {
        include: ["**/*.test.ts"],
        reporters: ["default", "junit"],
        outputFile: {
            junit: "reports/vitest-junit.xml",
        },
        typecheck: {
            enabled: true,
            checker: "tsrs",
            include: ["**/*.test.ts"],
        },
    },
});
