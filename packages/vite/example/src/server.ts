import { readFile } from "node:fs/promises";
import { createServer as createHttpServer } from "node:http";
import { fileURLToPath } from "node:url";

import { createServer } from "vite";

const host = process.env.HOST ?? "127.0.0.1";
const port = Number(process.env.PORT ?? 5173);
const root = fileURLToPath(new URL("..", import.meta.url));

// `badag()` sets `appType: "custom"`, so Vite does not serve HTML itself.
// Mount its middlewares and answer page requests explicitly.
const vite = await createServer({
    root,
    server: { middlewareMode: true },
});

const server = createHttpServer((request, response) => {
    vite.middlewares(request, response, async () => {
        if (request.url !== "/" && !request.url?.startsWith("/?")) {
            response.writeHead(404, { "content-type": "text/plain" });
            response.end("Not Found");

            return;
        }

        try {
            const template = await readFile(
                new URL("../index.html", import.meta.url),
                "utf-8"
            );

            const html = await vite.transformIndexHtml(request.url, template);

            response.writeHead(200, { "content-type": "text/html" });
            response.end(html);
        } catch (error) {
            if (error instanceof Error) {
                vite.ssrFixStacktrace(error);
            }

            response.writeHead(500, { "content-type": "text/plain" });
            response.end("Internal Server Error");
        }
    });
});

server.listen(port, host, () => {
    console.log(`Example running at http://${host}:${port}/`);
});

const shutdown = async () => {
    server.close();
    server.closeAllConnections();
    await vite.close();
};

process.on("SIGINT", () => {
    void shutdown();
});

process.on("SIGTERM", () => {
    void shutdown();
});
