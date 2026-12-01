/**
 * Dashboard-serving entry point.
 *
 * `route.ts` owns the UI route, `handler.ts` builds the oRPC handler with the
 * static file plugin, `serve.ts` adapts it to Vite middleware, and `plugin.ts`
 * wires it into the dev and preview servers.
 */
export { createUiHandler } from "./handler";

export { uiPlugin } from "./plugin";

export { createUiMiddleware } from "./serve";
