import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { queryClient } from "#/integrations/tanstack-query/root-provider";
import { router } from "#/router";

import "#/styles.css";

const container = document.querySelector("#app");

if (!(container instanceof HTMLElement)) {
    throw new TypeError("Missing #app element");
}

createRoot(container).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
        </QueryClientProvider>
    </StrictMode>
);
