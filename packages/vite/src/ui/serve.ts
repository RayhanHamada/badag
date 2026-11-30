import { getRequestListener } from "@hono/node-server";
import type { Connect } from "vite";

import { createUiApp } from "./app";
import { DEFAULT_UI_ROUTE } from "./route";

/**
 * Serves the Hono UI app from `uiDir` at {@link DEFAULT_UI_ROUTE}.
 *
 * Requests outside the UI route and non-GET/HEAD requests pass through to the
 * next Vite middleware.
 */
export const createUiMiddleware = (
    uiDir: string
): Connect.NextHandleFunction => {
    const app = createUiApp(uiDir);
    const listener = getRequestListener((request) => app.fetch(request));

    return (request, response, next) => {
        if (request.method !== "GET" && request.method !== "HEAD") {
            return next();
        }

        const [pathname = ""] = (request.url ?? "/").split("?", 2);

        if (
            pathname !== DEFAULT_UI_ROUTE &&
            !pathname.startsWith(`${DEFAULT_UI_ROUTE}/`)
        ) {
            return next();
        }

        void listener(request, response);
    };
};
