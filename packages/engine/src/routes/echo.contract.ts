import { openapi } from "@orpc/openapi";
import * as v from "valibot";

import { baseOc } from "../base.contract";

export const echoContract = baseOc
    .meta(
        openapi({
            method: "POST",
            path: "/echo",
            tags: ["example"],
            summary: "Echo a message",
        })
    )
    .input(
        v.object({
            headers: v.optional(
                v.object({
                    "x-request-id": v.optional(v.string()),
                })
            ),
            body: v.object({
                message: v.pipe(v.string(), v.minLength(1)),
            }),
        })
    )
    .output(
        v.object({
            status: v.literal(200),
            headers: v.object({
                "x-request-id": v.string(),
            }),
            body: v.object({
                message: v.string(),
                requestId: v.string(),
            }),
        })
    );
