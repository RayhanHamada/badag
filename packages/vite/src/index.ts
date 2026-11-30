import path from "node:path";
import { fileURLToPath } from "node:url";

import type { Plugin } from "vite";

import { uiPlugin } from "./ui";
import { DEFAULT_UI_ROUTE } from "./ui/route";

// Works from both src/index.ts and the bundled dist/index.mjs: both resolve
// to <package>/dist/ui.
const UI_DIR = path.resolve(
    fileURLToPath(new URL("../dist/ui/", import.meta.url))
);

export interface BadagOptions {
    /**
     * URL path where the dashboard is mounted.
     *
     * @default "/__badag"
     */
    prefix?: string;
}

const normalizePrefix = (prefix: string): string => {
    const rooted = prefix.startsWith("/") ? prefix : `/${prefix}`;

    return rooted.replace(/\/+$/u, "") || "/";
};

/**
 * Badag's Vite plugin.
 *
 * Mounts the prebuilt dashboard at `prefix` in dev and preview.
 */
export function badag(options: BadagOptions = {}): Plugin[] {
    const prefix = normalizePrefix(options.prefix ?? DEFAULT_UI_ROUTE);

    return [uiPlugin(UI_DIR, prefix)];
}
