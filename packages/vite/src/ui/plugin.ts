import type { Plugin } from "vite";

import { mountMiddleware } from "../mount";
import { createUiMiddleware } from "./serve";

/**
 * Wires the dashboard into Vite's dev and preview servers.
 */
export const uiPlugin = (uiDir: string, prefix: string): Plugin => ({
    name: "badag-local-ui",
    configureServer(server) {
        mountMiddleware(
            server,
            prefix,
            "UI",
            createUiMiddleware(uiDir, prefix)
        );
    },
    configurePreviewServer(server) {
        mountMiddleware(
            server,
            prefix,
            "UI",
            createUiMiddleware(uiDir, prefix)
        );
    },
});
