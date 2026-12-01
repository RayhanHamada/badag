import { baseOs } from "../base";
import { echoContract } from "./echo.contract";

export const echo = baseOs(echoContract).handler(({ input, errors }) => {
    if (input.body.message.toLowerCase().includes("forbidden")) {
        throw errors.REQUEST_REJECTED({
            data: { reason: "The message contains a forbidden word." },
        });
    }

    const requestId = input.headers?.["x-request-id"] ?? crypto.randomUUID();

    return {
        status: 200 as const,
        headers: { "x-request-id": requestId },
        body: {
            message: input.body.message,
            requestId,
        },
    };
});
