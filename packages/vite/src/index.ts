import type { Plugin } from "vite";

type Options = Record<string, unknown>;

/**
 * Badag's Vite plugin.
 *
 * Valid and hook-free for now; build-time integration lands here.
 */
export function badag(_: Options): Plugin {
    return {
        name: "badag",
    };
}
