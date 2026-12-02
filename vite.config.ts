import ultracite from "ultracite/oxfmt";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import react from "ultracite/oxlint/react";
import shadcn from "ultracite/oxlint/shadcn";
import tanstack from "ultracite/oxlint/tanstack";
import vitest from "ultracite/oxlint/vitest";
import { defineProject } from "vite-plus";

const ignorePatterns = [
    "**/.agents/**",
    "**/.cloudflare/**",
    "**/migrations/**",
    "**/components/ui/**",
    "**/hooks/use-highlighted-code.ts",
    "**/hooks/use-mobile.ts",
    "**/lib/highlighter.tsx",
    "**/routeTree.gen.ts",
    "**/skills-lock.json",
    "**/.badag",
    "**/docs/**",
    ...(core.ignorePatterns ?? []),
];

export default defineProject({
    fmt: {
        ...ultracite,
        ignorePatterns,
        tabWidth: 4,
    },

    lint: {
        ignorePatterns,
        env: core.env,
        extends: [core, react, tanstack, vitest, shadcn, antiSlop],
        jsPlugins: shadcn.jsPlugins,
        rules: {
            "require-await": "off",
            "func-style": "off",
            "anti-slop/no-unsafe-dictionary-type": "off",
            "anti-slop/no-unknown-returns": "off",
            "no-warning-comments": "off",
            "oxc/no-barrel-file": "off",
            "class-methods-use-this": "off",
            "max-classes-per-file": "off",
        },
    },

    staged: {
        "*": "vp check --fix",
    },

    test: {
        include: ["**/*.test.ts"],
    },
});
