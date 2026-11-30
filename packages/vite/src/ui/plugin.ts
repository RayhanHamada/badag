import type { Plugin, PreviewServer, ViteDevServer } from "vite";

import { DEFAULT_UI_ROUTE } from "./route";
import { createUiMiddleware } from "./serve";

const mountUi = (server: PreviewServer | ViteDevServer, uiDir: string) => {
    server.middlewares.use(createUiMiddleware(uiDir));

    const logMounted = () => {
        const baseUrl =
            server.resolvedUrls?.local[0] ?? server.resolvedUrls?.network[0];

        const uiUrl = baseUrl
            ? new URL(DEFAULT_UI_ROUTE, baseUrl).href
            : DEFAULT_UI_ROUTE;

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
 * Wires the UI domain into Vite's dev and preview servers.
 */
export const uiPlugin = (uiDir: string): Plugin => ({
    name: "badag-local-ui",
    configureServer(server) {
        mountUi(server, uiDir);
    },
    configurePreviewServer(server) {
        mountUi(server, uiDir);
    },
});
