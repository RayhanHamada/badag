import type { Connect } from "vite";

import { createUiHandler } from "./handler";

/**
 * Serves the prebuilt dashboard from `uiDir` at `prefix`.
 *
 * Requests outside the UI route and non-GET/HEAD requests pass through to the
 * next Vite middleware.
 */
export const createUiMiddleware = (
    uiDir: string,
    prefix: string
): Connect.NextHandleFunction => {
    const handler = createUiHandler(uiDir, prefix);

    // SAFETY: Badag normalizes the mount prefix to start with "/".
    const httpPrefix = prefix as `/${string}`;

    return async (request, response, next) => {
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

        try {
            const { matched } = await handler.handle(request, response, {
                context: {},
                prefix: httpPrefix,
            });

            if (matched) {
                return;
            }

            response.statusCode = 404;
            response.setHeader("cache-control", "no-cache");
            response.setHeader("content-type", "text/plain; charset=utf-8");
            response.end("Not Found");
        } catch (error) {
            console.error("[badag] UI request failed", error);

            if (response.headersSent) {
                response.end();

                return;
            }

            response.statusCode = 500;
            response.setHeader("content-type", "text/plain; charset=utf-8");
            response.end("Internal Server Error");
        }
    };
};
