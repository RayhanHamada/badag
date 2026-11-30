import { getRequestListener } from "@hono/node-server";
import type { Connect } from "vite";

type ApiFetchHandler = (request: Request) => Promise<Response>;

/**
 * Adapts the engine's fetch handler to Vite's Connect middleware.
 *
 * Requests outside `prefix` pass through. Requests under it are answered by
 * the engine, including its 404 for unknown API paths.
 */
export const createApiMiddleware = (
    fetchHandler: ApiFetchHandler,
    prefix: string
): Connect.NextHandleFunction => {
    const listener = getRequestListener(fetchHandler);

    return (request, response, next) => {
        const [pathname = ""] = (request.url ?? "/").split("?", 2);

        if (pathname !== prefix && !pathname.startsWith(`${prefix}/`)) {
            return next();
        }

        void listener(request, response);
    };
};
