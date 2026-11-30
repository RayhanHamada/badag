import { createFetchHandler } from "@badag/engine";
import type { Plugin } from "vite";

import { mountMiddleware } from "../mount";
import { createApiMiddleware } from "./serve";

/**
 * Mounts the Badag engine API in Vite's dev and preview servers.
 */
export const apiPlugin = (prefix: string): Plugin => {
    const fetchHandler = createFetchHandler(prefix);

    return {
        name: "badag-local-api",
        configureServer(server) {
            mountMiddleware(
                server,
                prefix,
                "API",
                createApiMiddleware(fetchHandler, prefix)
            );
        },
        configurePreviewServer(server) {
            mountMiddleware(
                server,
                prefix,
                "API",
                createApiMiddleware(fetchHandler, prefix)
            );
        },
    };
};
