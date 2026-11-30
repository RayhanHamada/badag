import { readFile } from "node:fs/promises";
import path from "node:path";

import { serveStatic } from "@hono/node-server/serve-static";
import type { Context } from "hono";
import { Hono } from "hono";

import { DEFAULT_UI_ROUTE } from "./route";

const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
const NO_CACHE = "no-cache";

const isErrno = (error: Error, code: string) =>
    "code" in error && error.code === code;

/**
 * Request path relative to the mount point, decoded for filesystem lookup.
 * Returns `undefined` when percent-encoding is invalid.
 */
const getRequestPath = (c: Context) => {
    try {
        return (
            decodeURIComponent(c.req.path.slice(DEFAULT_UI_ROUTE.length)) || "/"
        );
    } catch {
        // Invalid percent-encoding: the caller responds with 400.
    }
};

const indexResponse = async (c: Context, uiDir: string) => {
    const html = await readFile(path.join(uiDir, "index.html"));

    return new Response(c.req.method === "HEAD" ? null : html, {
        headers: {
            "cache-control": NO_CACHE,
            "content-type": "text/html; charset=utf-8",
        },
    });
};

const clientResponse = async (c: Context, uiDir: string) => {
    const requestPath = getRequestPath(c);

    if (requestPath === undefined) {
        return c.text("Bad Request", 400);
    }

    if (path.extname(requestPath)) {
        return c.text("Not Found", 404);
    }

    return indexResponse(c, uiDir);
};

/**
 * Hono app that serves the prebuilt dashboard from `uiDir`.
 *
 * Mounted under {@link DEFAULT_UI_ROUTE}. Assets are cached immutably; the SPA
 * entry is always revalidated.
 */
export const createUiApp = (uiDir: string): Hono => {
    const app = new Hono();

    app.use(
        `${DEFAULT_UI_ROUTE}/*`,
        serveStatic({
            root: uiDir,
            rewriteRequestPath: (requestPath) =>
                requestPath.slice(DEFAULT_UI_ROUTE.length) || "/",
            onFound: (_filePath, c) => {
                c.header(
                    "cache-control",
                    c.req.path.startsWith(`${DEFAULT_UI_ROUTE}/assets/`)
                        ? IMMUTABLE_CACHE
                        : NO_CACHE
                );
            },
        })
    );
    app.get(DEFAULT_UI_ROUTE, (c) => indexResponse(c, uiDir));
    app.get(`${DEFAULT_UI_ROUTE}/`, (c) => indexResponse(c, uiDir));
    app.get(`${DEFAULT_UI_ROUTE}/*`, (c) => clientResponse(c, uiDir));

    const onError = (error: Error, c: Context) => {
        if (isErrno(error, "ENOENT")) {
            return c.text(
                `Badag UI assets are missing from ${uiDir}. Build @badag/vite before starting this server.`,
                500
            );
        }

        console.error("[badag] UI request failed", error);

        return c.text("Internal Server Error", 500);
    };

    app.onError(onError);

    return app;
};
