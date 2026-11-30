import { readFile } from "node:fs/promises";
import path from "node:path";

import { serveStatic } from "@hono/node-server/serve-static";
import type { Context } from "hono";
import { Hono } from "hono";

const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
const NO_CACHE = "no-cache";

const isErrno = (error: Error, code: string) =>
    "code" in error && error.code === code;

const escapeHtmlAttribute = (value: string) =>
    value
        .replaceAll("&", "&amp;")
        .replaceAll('"', "&quot;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");

const routeFor = (prefix: string, suffix: string) =>
    prefix === "/" ? suffix || "/" : `${prefix}${suffix}`;

/**
 * Injects the mount prefix as the document base so the dashboard's relative
 * asset URLs resolve under any configured prefix.
 */
const withBaseHref = (html: string, prefix: string) => {
    const href = escapeHtmlAttribute(prefix === "/" ? "/" : `${prefix}/`);

    return html.replace("<head>", `<head><base href="${href}">`);
};

/**
 * Request path relative to the mount point, decoded for filesystem lookup.
 * Returns `undefined` when percent-encoding is invalid.
 */
const getRequestPath = (c: Context, prefix: string) => {
    try {
        const requestPath =
            prefix === "/" ? c.req.path : c.req.path.slice(prefix.length);

        return decodeURIComponent(requestPath) || "/";
    } catch {
        // Invalid percent-encoding: the caller responds with 400.
    }
};

const indexResponse = async (c: Context, uiDir: string, prefix: string) => {
    const html = await readFile(path.join(uiDir, "index.html"), "utf-8");
    const body = withBaseHref(html, prefix);

    return new Response(c.req.method === "HEAD" ? null : body, {
        headers: {
            "cache-control": NO_CACHE,
            "content-type": "text/html; charset=utf-8",
        },
    });
};

const clientResponse = async (c: Context, uiDir: string, prefix: string) => {
    const requestPath = getRequestPath(c, prefix);

    if (requestPath === undefined) {
        return c.text("Bad Request", 400);
    }

    if (path.extname(requestPath)) {
        return c.text("Not Found", 404);
    }

    return indexResponse(c, uiDir, prefix);
};

/**
 * Hono app that serves the prebuilt dashboard from `uiDir`.
 *
 * Mounted under `prefix`. Assets are cached immutably; the SPA entry is always
 * revalidated.
 */
export const createUiApp = (uiDir: string, prefix: string): Hono => {
    const app = new Hono();
    const route = (suffix: string) => routeFor(prefix, suffix);

    app.get(route(""), (c) => indexResponse(c, uiDir, prefix));
    app.get(route("/"), (c) => indexResponse(c, uiDir, prefix));
    app.use(
        route("/*"),
        serveStatic({
            root: uiDir,
            rewriteRequestPath: (requestPath) =>
                prefix === "/"
                    ? requestPath
                    : requestPath.slice(prefix.length) || "/",
            onFound: (_filePath, c) => {
                c.header(
                    "cache-control",
                    c.req.path.startsWith(route("/assets/"))
                        ? IMMUTABLE_CACHE
                        : NO_CACHE
                );
            },
        })
    );
    app.get(route("/*"), (c) => clientResponse(c, uiDir, prefix));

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
