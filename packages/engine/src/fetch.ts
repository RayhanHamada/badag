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

export function createFetchHandler(
    prefix: `/${string}`
): (request: Request) => Promise<Response> {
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
                            servers: [{ url: prefix }],
                        },
                    }),
            }),
        ],
    });

    return async function fetch(request: Request): Promise<Response> {
        const { matched, response } = await handler.handle(request, {
            prefix,
            context: {},
        });

        if (matched) {
            return response;
        }

        return new Response("Not found", { status: 404 });
    };
}
