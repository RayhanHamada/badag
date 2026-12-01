import path from "node:path";
import { fileURLToPath } from "node:url";

import type { Plugin } from "vite";

import { PluginContext } from "./context";
import { apiPlugin } from "./plugins/api/plugin";
import { dagsPlugin } from "./plugins/dags/plugin";
import { uiPlugin } from "./plugins/ui";
import { DEFAULT_PREFIX } from "./plugins/ui/route";

// Works from both src/index.ts and the bundled dist/index.mjs: both resolve
// to <package>/dist/ui.
const UI_DIR = path.resolve(
    fileURLToPath(new URL("../dist/ui/", import.meta.url))
);

export interface BadagOptions {
    /**
     * URL path where the dashboard and API are mounted.
     *
     * The dashboard serves under the prefix; the API serves under
     * `${prefix}/api`.
     *
     * @default "/"
     */
    prefix?: string;
}

const normalizePrefix = (prefix: string): string => {
    const rooted = prefix.startsWith("/") ? prefix : `/${prefix}`;

    return rooted.replace(/\/+$/u, "") || "/";
};

/**
 * Badag's Vite plugin set.
 *
 * Discovers DAG definitions under `src/dags`, and mounts the prebuilt
 * dashboard and Badag API in dev and preview.
 */
export function badag(options: BadagOptions = {}): Plugin[] {
    const prefix = normalizePrefix(options.prefix ?? DEFAULT_PREFIX);

    const ctx = new PluginContext({
        prefix,
        uiDir: UI_DIR,
    });

    // The API owns its subtree; the UI fallback owns everything else under
    // the prefix, so the API middleware must be registered first. The DAG
    // plugin mounts nothing; it only evaluates host modules in dev.
    return [dagsPlugin(ctx), apiPlugin(ctx), uiPlugin(ctx)];
}
