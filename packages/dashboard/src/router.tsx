import { createRouter } from "@tanstack/react-router";

import { queryClient } from "./integrations/tanstack-query/root-provider";
import { routeTree } from "./routeTree.gen";

// Vite's base includes the mount prefix: "/__badag/" in builds served by
// @badag/vite, "/" when the dashboard runs on its own.
const basepath = import.meta.env.BASE_URL.replace(/\/+$/u, "") || "/";

export const router = createRouter({
    basepath,
    context: { queryClient },
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    routeTree,
    scrollRestoration: true,
});

declare module "@tanstack/react-router" {
    interface Register {
        router: typeof router;
    }
}
