import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";

describe("", () => {
    it("responds using the configured Worker binding", async () => {
        const response = await exports.default.fetch("https://example.com/");
        expect(response.status).toBe(200);
        await expect(response.text()).resolves.toBe("Hello World!");
    });
});
