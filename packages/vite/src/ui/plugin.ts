import type { Plugin, PreviewServer, ViteDevServer } from "vite";

import { createUiMiddleware } from "./serve";

const mountUi = (
    server: PreviewServer | ViteDevServer,
    uiDir: string,
    prefix: string
) => {
    server.middlewares.use(createUiMiddleware(uiDir, prefix));

    const logMounted = () => {
        const baseUrl =
            server.resolvedUrls?.local[0] ?? server.resolvedUrls?.network[0];

        const uiUrl = baseUrl ? new URL(prefix, baseUrl).href : prefix;

        server.config.logger.info(`[badag] UI mounted at ${uiUrl}`, {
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

/**
 * Wires the dashboard into Vite's dev and preview servers.
 */
export const uiPlugin = (uiDir: string, prefix: string): Plugin => ({
    name: "badag-local-ui",
    configureServer(server) {
        mountUi(server, uiDir, prefix);
    },
    configurePreviewServer(server) {
        mountUi(server, uiDir, prefix);
    },
});
