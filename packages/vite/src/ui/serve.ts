import { getRequestListener } from "@hono/node-server";
import type { Connect } from "vite";

import { createUiApp } from "./app";

/**
 * Serves the Hono UI app from `uiDir` at `prefix`.
 *
 * Requests outside the UI route and non-GET/HEAD requests pass through to the
 * next Vite middleware.
 */
export const createUiMiddleware = (
    uiDir: string,
    prefix: string
): Connect.NextHandleFunction => {
    const app = createUiApp(uiDir, prefix);
    const listener = getRequestListener((request) => app.fetch(request));

    return (request, response, next) => {
        if (request.method !== "GET" && request.method !== "HEAD") {
            return next();
        }

        const [pathname = ""] = (request.url ?? "/").split("?", 2);

        if (
            prefix !== "/" &&
            pathname !== prefix &&
            !pathname.startsWith(`${prefix}/`)
        ) {
            return next();
        }

        void listener(request, response);
    };
};
