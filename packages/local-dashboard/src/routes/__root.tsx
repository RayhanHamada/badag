import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
    HeadContent,
    Link,
    Outlet,
    createRootRouteWithContext,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";

import { Toaster } from "#/components/toaster";
import TanStackQueryDevtools from "#/integrations/tanstack-query/devtools";

interface RouterContext {
    queryClient: QueryClient;
}

const RootComponent = () => (
    <>
        <HeadContent />
        <Toaster>
            <Outlet />
        </Toaster>
        {import.meta.env.DEV ? (
            <TanStackDevtools
                config={{ position: "bottom-right" }}
                plugins={[
                    {
                        name: "Router",
                        render: <TanStackRouterDevtoolsPanel />,
                    },
                    TanStackQueryDevtools,
                ]}
            />
        ) : null}
    </>
);

const NotFound = () => (
    <main className="p-8">
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-muted-foreground mt-2 text-sm">
            That page does not exist.
        </p>
        <Link className="mt-6 inline-block text-sm underline" to="/">
            Back to dashboard
        </Link>
    </main>
);

export const Route = createRootRouteWithContext<RouterContext>()({
    head: () => ({
        meta: [{ title: "Badag" }],
    }),
    component: RootComponent,
    notFoundComponent: NotFound,
});
