import { createFetchHandler } from "@badag/engine";
import type { Plugin } from "vite";

import type { PluginContext } from "../context";
import { mountMiddleware } from "../mount";
import { createApiMiddleware } from "./serve";

/**
 * Mounts the Badag engine API in Vite's dev and preview servers.
 */
export const apiPlugin = (ctx: PluginContext): Plugin => {
    const apiPrefix = ctx.prefix === "/" ? "/api" : `${ctx.prefix}/api`;

    const handler = createFetchHandler(apiPrefix);

    return {
        name: "badag-local-api",
        configureServer(server) {
            mountMiddleware(
                server,
                apiPrefix,
                "API",
                createApiMiddleware(handler, apiPrefix)
            );
        },
        configurePreviewServer(server) {
            mountMiddleware(
                server,
                apiPrefix,
                "API",
                createApiMiddleware(handler, apiPrefix)
            );
        },
    };
};
