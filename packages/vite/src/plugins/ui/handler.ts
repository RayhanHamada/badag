import { readFile } from "node:fs/promises";
import path from "node:path";

import { StaticFileHandlerPlugin } from "@orpc/node";
import type { Context, StandardResponse } from "@orpc/server";
import { RPCHandler } from "@orpc/server/node";
import type { StandardHandlerRoutingInterceptor } from "@orpc/server/standard";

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

/**
 * Injects the mount prefix as the document base so the dashboard's relative
 * asset URLs resolve under any configured prefix.
 */
const withBaseHref = (html: string, prefix: string) => {
    const href = escapeHtmlAttribute(prefix === "/" ? "/" : `${prefix}/`);

    return html.replace("<head>", `<head><base href="${href}">`);
};

const textResponse = (
    body: string,
    status: number,
    method: string
): StandardResponse => {
    const blob = new Blob([body]);

    return {
        body: method === "HEAD" ? new Blob([]).stream() : blob.stream(),
        headers: {
            "cache-control": NO_CACHE,
            "content-length": String(blob.size),
            "content-type": "text/plain; charset=utf-8",
        },
        status,
    };
};

const getPathname = (url: string) =>
    new URL(url, "http://badag.local").pathname;

const relativeToPrefix = (pathname: string, prefix: string) => {
    if (prefix === "/") {
        return pathname;
    }

    if (pathname === prefix) {
        return "/";
    }

    return pathname.startsWith(`${prefix}/`)
        ? pathname.slice(prefix.length)
        : undefined;
};

const indexResponse = async (
    uiDir: string,
    prefix: string,
    method: string
): Promise<StandardResponse> => {
    try {
        const html = await readFile(path.join(uiDir, "index.html"), "utf-8");
        const body = new Blob([withBaseHref(html, prefix)]);

        return {
            body: method === "HEAD" ? new Blob([]).stream() : body.stream(),
            headers: {
                "cache-control": NO_CACHE,
                "content-length": String(body.size),
                "content-type": "text/html; charset=utf-8",
            },
            status: 200,
        };
    } catch (error) {
        if (error instanceof Error && isErrno(error, "ENOENT")) {
            return textResponse(
                `Badag UI assets are missing from ${uiDir}. Build @badag/vite before starting this server.`,
                500,
                method
            );
        }

        console.error("[badag] UI request failed", error);

        return textResponse("Internal Server Error", 500, method);
    }
};

/**
 * Serves the SPA entry for extensionless paths and applies cache policy to
 * files matched by the static handler.
 */
const createUiInterceptor =
    (
        uiDir: string,
        prefix: string
    ): StandardHandlerRoutingInterceptor<Context> =>
    async ({ next: advance, request }) => {
        const pathname = getPathname(request.url);
        const relative = relativeToPrefix(pathname, prefix);

        if (relative === undefined) {
            return advance();
        }

        let requestPath: string;

        try {
            requestPath = decodeURIComponent(relative) || "/";
        } catch {
            return {
                matched: true,
                response: textResponse("Bad Request", 400, request.method),
            };
        }

        if (!path.extname(requestPath)) {
            return {
                matched: true,
                response: await indexResponse(uiDir, prefix, request.method),
            };
        }

        const result = await advance();

        if (result.matched) {
            result.response.headers["cache-control"] = relative.startsWith(
                "/assets/"
            )
                ? IMMUTABLE_CACHE
                : NO_CACHE;
        }

        return result;
    };

/**
 * oRPC handler that serves the prebuilt dashboard from `uiDir`.
 *
 * Static files are served by `StaticFileHandlerPlugin` under `prefix`. The
 * interceptor serves the SPA entry with the mount prefix as `<base>` and sets
 * cache headers per route. The router is intentionally empty; this handler
 * only hosts the static plugin and interceptor.
 */
export const createUiHandler = (
    uiDir: string,
    prefix: string
): RPCHandler<Context> =>
    new RPCHandler<Context>(
        {},
        {
            plugins: [
                new StaticFileHandlerPlugin<Context>({
                    cacheControl: false,
                    indexFile: false,
                    rootDir: uiDir,
                }),
            ],
            routingInterceptors: [createUiInterceptor(uiDir, prefix)],
        }
    );
