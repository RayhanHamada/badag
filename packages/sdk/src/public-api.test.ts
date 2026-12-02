import { describe, expect, it } from "vite-plus/test";

import * as sdk from "./index";

describe("@badag/sdk", () => {
    it("exposes only the authoring surface", () => {
        expect(Object.keys(sdk).toSorted()).toStrictEqual(
            [
                "DEFAULT_TRIGGER_RULE",
                "TRIGGER_RULE_ENUM",
                "branch",
                "dag",
                "delay",
                "sensor",
                "shortCircuit",
                "task",
                "trigger",
            ].toSorted()
        );
    });

    it("captures a DAG definition without building it", () => {
        const extract = sdk.task("extract", { run: () => 42 });
        const load = sdk.task("load", { run: () => "stored" });

        const definition = sdk.dag(
            { description: "Nightly load", name: "etl" },
            ($) => $`${extract} >> ${load}`
        );

        expect({
            description: definition.description,
            name: definition.name,
        }).toStrictEqual({ description: "Nightly load", name: "etl" });
        expect(definition.expressions).toHaveLength(1);

        const [expression] = definition.expressions;

        expect([...expression.segments]).toStrictEqual(["", " >> ", ""]);
        expect(expression.operands).toStrictEqual([extract, load]);
        expect("spec" in definition || "build" in definition).toBeFalsy();
    });

    it("captures multiple expressions and omits an absent description", () => {
        const extract = sdk.task("extract", { run: () => 42 });
        const load = sdk.task("load", { run: () => "stored" });
        const publish = sdk.task("publish", { run: () => "published" });

        const definition = sdk.dag({ name: "etl" }, ($) => [
            $`${extract} >> ${load}`,
            $`${load} >> ${publish}`,
        ]);

        expect(definition.expressions).toHaveLength(2);
        expect("description" in definition).toBeFalsy();
    });
});
