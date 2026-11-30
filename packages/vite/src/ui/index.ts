/**
 * UI domain entry point.
 *
 * `route.ts` owns the mount path, `app.ts` defines the Hono routes,
 * `serve.ts` adapts Hono to Vite's middleware, and `plugin.ts` wires it into
 * the dev and preview servers.
 */
export { createUiApp } from "./app";

export { uiPlugin } from "./plugin";

export { createUiMiddleware } from "./serve";
