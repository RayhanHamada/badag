import { oc } from "@orpc/contract";
import { openapi } from "@orpc/openapi";
import * as v from "valibot";

export const baseOc = oc
    .meta(
        openapi({
            inputStructure: "detailed",
            outputStructure: "detailed",
        })
    )
    .errors({
        REQUEST_REJECTED: {
            message: "Request rejected",
            data: v.object({
                reason: v.pipe(v.string(), v.minLength(1)),
            }),
        },
    });
