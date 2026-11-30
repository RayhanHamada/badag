import { COMMON_ERROR_STATUS_MAP, OpenAPIGenerator } from "@orpc/openapi";
import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferenceHandlerPlugin } from "@orpc/openapi/plugins";
import { ValibotToJsonSchemaConverter } from "@orpc/valibot";

import { router } from "./routes";

const DOCS_PATH = "/docs";
const SPEC_PATH = "/openapi.json";

const errorStatusMap = {
    ...COMMON_ERROR_STATUS_MAP,
    REQUEST_REJECTED: 422,
};

const normalizePrefix = (prefix: string): `/${string}` => {
    const rooted = prefix.startsWith("/") ? prefix : `/${prefix}`;
    const normalized = rooted.replace(/\/+$/u, "") || "/";

    // SAFETY: rooted starts with "/" and stripping trailing slashes preserves
    // that; an empty result becomes "/".
    return normalized as `/${string}`;
};

export function createFetchHandler(
    prefix: string
): (request: Request) => Promise<Response> {
    const apiPrefix = normalizePrefix(prefix);

    const generator = new OpenAPIGenerator({
        converters: [new ValibotToJsonSchemaConverter({ cache: true })],
    });

    const handler = new OpenAPIHandler(router, {
        errorStatusMap,
        plugins: [
            new OpenAPIReferenceHandlerPlugin({
                docsPath: DOCS_PATH,
                specPath: SPEC_PATH,
                spec: () =>
                    generator.generate(router, {
                        errorStatusMap,
                        base: {
                            info: {
                                title: "Badag Engine API",
                                version: "0.0.0",
                            },
                            servers: [{ url: apiPrefix }],
                        },
                    }),
            }),
        ],
    });

    return async function fetch(request: Request): Promise<Response> {
        const { matched, response } = await handler.handle(request, {
            prefix: apiPrefix,
            context: {},
        });

        if (matched) {
            return response;
        }

        return new Response("Not found", { status: 404 });
    };
}
