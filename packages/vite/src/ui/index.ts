/**
 * UI domain entry point.
 *
 * `route.ts` owns the mount path, `serve.ts` serves the prebuilt app, and
 * `plugin.ts` wires it into Vite's dev and preview servers.
 */
export { uiPlugin } from "./plugin";

export { createUiMiddleware } from "./serve";
