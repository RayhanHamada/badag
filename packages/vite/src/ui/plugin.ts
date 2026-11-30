import type { Plugin, PreviewServer, ViteDevServer } from "vite";

import { DEFAULT_UI_ROUTE } from "./route";
import { createUiMiddleware } from "./serve";

const mountUi = (server: PreviewServer | ViteDevServer, uiDir: string) => {
    server.middlewares.use(createUiMiddleware(uiDir));
    server.config.logger.info(`[badag] UI mounted at ${DEFAULT_UI_ROUTE}`, {
        timestamp: true,
    });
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
