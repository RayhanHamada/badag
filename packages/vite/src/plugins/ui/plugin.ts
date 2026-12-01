import type { Plugin } from "vite";

import type { PluginContext } from "../../context";
import { mountMiddleware } from "../../mount";
import { createUiMiddleware } from "./serve";

/**
 * Wires the dashboard into Vite's dev and preview servers.
 */
export const uiPlugin = (context: PluginContext): Plugin => {
    const { prefix, uiDir } = context;

    return {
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
    };
};
