import type { Connect, PreviewServer, ViteDevServer } from "vite";

/**
 * Installs a Connect middleware and logs the URL where it is reachable.
 */
export const mountMiddleware = (
    server: PreviewServer | ViteDevServer,
    prefix: string,
    label: string,
    middleware: Connect.NextHandleFunction
): void => {
    server.middlewares.use(middleware);

    const logMounted = () => {
        const baseUrl =
            server.resolvedUrls?.local[0] ?? server.resolvedUrls?.network[0];

        const url = baseUrl ? new URL(prefix, baseUrl).href : prefix;

        server.config.logger.info(`[badag] ${label} mounted at ${url}`, {
            timestamp: true,
        });
    };

    if (server.httpServer) {
        server.httpServer.once("listening", logMounted);
    } else {
        // Middleware mode has no URL to resolve.
        logMounted();
    }
};
