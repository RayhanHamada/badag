import path from "node:path";
import { fileURLToPath } from "node:url";

import type { Plugin } from "vite";

import { uiPlugin } from "./ui";

// Works from both src/index.ts and the bundled dist/index.mjs: both resolve
// to <package>/dist/ui.
const UI_DIR = path.resolve(
    fileURLToPath(new URL("../dist/ui/", import.meta.url))
);

/**
 * Badag's Vite plugin.
 *
 * Mounts the prebuilt dashboard at `/__badag` in dev and preview.
 */
export function badag(): Plugin[] {
    return [uiPlugin(UI_DIR)];
}
