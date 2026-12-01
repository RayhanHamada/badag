import { createRouter } from "@tanstack/react-router";

import { queryClient } from "./integrations/tanstack-query/root-provider";
import { routeTree } from "./routeTree.gen";

// @badag/vite injects <base href="<prefix>/"> when serving this build, so the
// router reads the mount prefix from the document. Standalone builds fall back
// to Vite's base; relative bases serve from the root.
const getBasePath = () => {
    if (typeof document !== "undefined") {
        const base = document.querySelector<HTMLBaseElement>("base[href]");

        if (base) {
            return new URL(base.href).pathname.replace(/\/+$/u, "") || "/";
        }
    }

    const buildBase = import.meta.env.BASE_URL;

    return buildBase.startsWith("/")
        ? buildBase.replace(/\/+$/u, "") || "/"
        : "/";
};

export const router = createRouter({
    basepath: getBasePath(),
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
