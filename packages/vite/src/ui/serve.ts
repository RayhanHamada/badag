import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import type { ServerResponse } from "node:http";
import path from "node:path";

import type { Connect } from "vite";

import { DEFAULT_UI_ROUTE } from "./route";

const MIME_TYPES = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".ico": "image/x-icon",
    ".jpeg": "image/jpeg",
    ".jpg": "image/jpeg",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".map": "application/json; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".txt": "text/plain; charset=utf-8",
    ".wasm": "application/wasm",
    ".webp": "image/webp",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
} satisfies Record<string, string>;

const resolveFile = (uiDir: string, requestPath: string) => {
    const filePath = path.normalize(path.join(uiDir, requestPath));

    return filePath.startsWith(`${uiDir}${path.sep}`) ? filePath : undefined;
};

async function respond(
    uiDir: string,
    request: Connect.IncomingMessage,
    response: ServerResponse,
    next: Connect.NextFunction,
    pathname: string,
    requestPath: string
) {
    try {
        const filePath = resolveFile(uiDir, requestPath);

        if (filePath) {
            try {
                const info = await stat(filePath);

                if (info.isFile()) {
                    const extension = path.extname(filePath);

                    // SAFETY: extensions are open-ended; unknown keys fall
                    // back to octet-stream.
                    const contentType =
                        MIME_TYPES[extension as keyof typeof MIME_TYPES] ??
                        "application/octet-stream";

                    response.writeHead(200, {
                        "cache-control": pathname.startsWith(
                            `${DEFAULT_UI_ROUTE}/assets/`
                        )
                            ? "public, max-age=31536000, immutable"
                            : "no-cache",
                        "content-length": info.size,
                        "content-type": contentType,
                    });

                    if (request.method === "HEAD") {
                        response.end();
                    } else {
                        createReadStream(filePath).pipe(response);
                    }

                    return;
                }
            } catch {
                // Not a file; fall through to the SPA entry.
            }
        }

        if (path.extname(requestPath)) {
            response.writeHead(404, {
                "content-type": "text/plain; charset=utf-8",
            });
            response.end("Not Found");

            return;
        }

        const html = await readFile(path.join(uiDir, "index.html"));

        response.writeHead(200, {
            "cache-control": "no-cache",
            "content-type": "text/html; charset=utf-8",
        });
        response.end(request.method === "HEAD" ? undefined : html);
    } catch (error) {
        if (
            error instanceof Error &&
            "code" in error &&
            error.code === "ENOENT"
        ) {
            response.writeHead(500, {
                "content-type": "text/plain; charset=utf-8",
            });
            response.end(
                `Badag UI assets are missing from ${uiDir}. Build @badag/vite before starting this server.`
            );

            return;
        }

        return next(error);
    }
}

/**
 * Serves the prebuilt dashboard from `uiDir` at {@link DEFAULT_UI_ROUTE}.
 *
 * `/__badag` and `/__badag/` both serve the app. Handles static assets and the
 * SPA fallback; requests outside the UI route pass through to the next
 * middleware.
 */
export const createUiMiddleware =
    (uiDir: string): Connect.NextHandleFunction =>
    (request, response, next) => {
        if (request.method !== "GET" && request.method !== "HEAD") {
            return next();
        }

        const [pathname = ""] = (request.url ?? "/").split("?", 2);

        if (
            pathname !== DEFAULT_UI_ROUTE &&
            !pathname.startsWith(`${DEFAULT_UI_ROUTE}/`)
        ) {
            return next();
        }

        let requestPath: string;

        try {
            requestPath = decodeURIComponent(
                pathname.slice(DEFAULT_UI_ROUTE.length)
            );
        } catch {
            response.writeHead(400, {
                "content-type": "text/plain; charset=utf-8",
            });
            response.end("Bad Request");

            return;
        }

        void respond(uiDir, request, response, next, pathname, requestPath);
    };
