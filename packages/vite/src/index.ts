import type { Plugin } from "vite";

/**
 * Badag's Vite plugin set.
 *
 * The set is currently empty: the dashboard, API, and DAG discovery plugins
 * were removed from this package. Hosts keep calling `badag()` so the set can
 * grow again without changing their Vite config.
 */
export function badag(): Plugin[] {
    return [];
}
