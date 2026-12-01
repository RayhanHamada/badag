import { globSync } from "node:fs";
import { rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import type { DagDefinition } from "@badag/sdk";
import { build, normalizePath } from "vite";
import type { ResolvedConfig } from "vite";

/** Directory, relative to the Vite root, where dev DAG bundles are written. */
export const BUNDLE_DIR = ".badag";

const DEFAULT_DAG_INPUT = "src/dags/*.{ts,js}";

/** One emitted entry chunk of the dev DAG bundle. */
export interface DagBundleEntry {
    /** Source module the chunk was built from. */
    readonly file: string;
    /** Every source module inlined into the chunk. */
    readonly modules: readonly string[];
    /** Absolute path of the emitted chunk. */
    readonly output: string;
}

/**
 * Entry patterns the plugin bundles.
 *
 * The Vite config's `input` wins when set; an empty value falls back to
 * `src/dags/*.{ts,js}`. A string input is one pattern, an array is several,
 * and an object contributes its values.
 */
export const dagInputPatterns = (
    input: ResolvedConfig["input"]
): readonly string[] => {
    if (input === undefined) {
        return [DEFAULT_DAG_INPUT];
    }

    let patterns: readonly string[];

    // eslint-disable-next-line anti-slop/no-runtime-typeof -- `input` is a typed union; its primitive form is the discriminant.
    if (typeof input === "string") {
        patterns = [input];
    } else if (Array.isArray(input)) {
        patterns = input;
    } else {
        patterns = Object.values(input);
    }

    const present = patterns.filter((pattern) => pattern.trim() !== "");

    return present.length === 0 ? [DEFAULT_DAG_INPUT] : present;
};

/**
 * Absolute paths matched by `patterns` under `root`, sorted and deduplicated.
 * The bundle directory is excluded so its output never becomes an entry.
 */
export const scanDagEntries = (
    root: string,
    patterns: readonly string[]
): readonly string[] => {
    const bundleDir = normalizePath(path.resolve(root, BUNDLE_DIR));
    const files = new Set<string>();

    for (const pattern of patterns) {
        const absolute = path.isAbsolute(pattern)
            ? pattern
            : path.resolve(root, pattern);

        for (const file of globSync(absolute)) {
            const normalized = normalizePath(path.resolve(file));

            if (!normalized.startsWith(`${bundleDir}/`)) {
                files.add(normalized);
            }
        }
    }

    return [...files].toSorted();
};

/**
 * Bundle the entries into `BUNDLE_DIR`, replacing the previous build.
 *
 * Entry signatures are strict, so each emitted chunk keeps the exports its
 * source declares instead of being tree-shaken as an application entry.
 */
export const buildDagBundle = async (
    config: ResolvedConfig,
    files: readonly string[]
): Promise<readonly DagBundleEntry[]> => {
    const outDir = path.resolve(config.root, BUNDLE_DIR);

    if (files.length === 0) {
        await rm(outDir, { force: true, recursive: true });

        return [];
    }

    const result = await build({
        root: config.root,
        configFile: false,
        logLevel: "silent",
        mode: config.mode,
        resolve: { alias: config.resolve.alias },
        build: {
            outDir,
            emptyOutDir: true,
            minify: false,
            reportCompressedSize: false,
            sourcemap: false,
            write: true,
            rolldownOptions: {
                input: [...files],
                preserveEntrySignatures: "strict",
                output: {
                    chunkFileNames: "[name].mjs",
                    entryFileNames: "[name].mjs",
                    format: "es",
                },
            },
        },
    });

    const outputs = (Array.isArray(result) ? result : [result]).flatMap(
        (chunk) => ("output" in chunk ? chunk.output : [])
    );

    return outputs.flatMap((output): DagBundleEntry[] => {
        if (
            output.type !== "chunk" ||
            !output.isEntry ||
            output.facadeModuleId === null
        ) {
            return [];
        }

        return [
            {
                file: normalizePath(output.facadeModuleId),
                modules: output.moduleIds.map(normalizePath),
                output: path.join(outDir, output.fileName),
            },
        ];
    });
};

const isDagDefinition = (value: unknown): value is DagDefinition => {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    // SAFETY: `value` is a non-null object; the fields are probed, not assumed.
    const candidate = value as { name?: unknown; expressions?: unknown };

    return (
        typeof candidate.name === "string" &&
        Array.isArray(candidate.expressions)
    );
};

/**
 * Import one emitted chunk and collect the definitions it exports.
 *
 * `buildId` makes the import a fresh module instance on every rebuild.
 */
export const evaluateDagBundle = async (
    output: string,
    buildId: number
): Promise<readonly DagDefinition[]> => {
    const url = `${pathToFileURL(output).href}?v=${buildId}`;
    // The chunk path and cache-busting id exist only at runtime, so a static
    // import cannot name this module.
    const module: Record<string, unknown> = await import(url);

    return Object.values(module).filter(isDagDefinition);
};
