import type { Implementation, MaybePromise, NodeContext } from "@badag/core";
import type { StandardSchemaV1 } from "@standard-schema/spec";
import { describe, expect, expectTypeOf, it } from "vite-plus/test";

import { createDAG } from "./dag";
import { branch, delay, sensor, shortCircuit, task, trigger } from "./presets";
import type {
    BranchConfig,
    DelayConfig,
    SensorConfig,
    ShortCircuitConfig,
    TaskConfig,
    TriggerConfig,
} from "./presets";
import { TRIGGER_RULE_ENUM } from "./trigger-rule";

function schema<Value>(): StandardSchemaV1<Value, Value> {
    return {
        "~standard": {
            version: 1,
            vendor: "badag-test",
            // oxlint-disable-next-line anti-slop/no-unknown-parameters -- Standard Schema validate receives unknown.
            validate: (value: unknown) => ({
                // SAFETY: the fixture stands in for validation; the type
                // argument is the contract under test.
                value: value as Value,
            }),
        },
    };
}

const SHA256_HEX = /^[0-9a-f]{64}$/u;

function implementationOf<
    Node extends { readonly implementation?: Implementation },
>(node: Node): NonNullable<Node["implementation"]> {
    const { implementation } = node;

    if (implementation === undefined) {
        throw new Error("expected an implementation");
    }

    return implementation;
}

describe("presets", () => {
    it("builds a task with metadata", () => {
        const node = task("extract", {
            description: "Read source",
            triggerRule: TRIGGER_RULE_ENUM.AllDone,
            config: { retries: 2 },
            run: () => "raw",
        });

        expect(node.type).toBe("task");
        expect(node.config).toMatchObject({
            role: "compute",
            description: "Read source",
            triggerRule: "all_done",
            retries: 2,
        });
    });

    it("builds a branch router with its declared labels", async () => {
        const node = branch("route", {
            branches: ["us", "eu"] as const,
            choose: () => "us",
        });

        expect(node.type).toBe("branch");
        expect(node.config).toMatchObject({
            role: "router",
            branches: ["us", "eu"],
        });
        await expect(
            Promise.resolve(
                implementationOf(node).run({
                    key: "route",
                })
            )
        ).resolves.toBe("us");
    });

    it("builds a sensor waiter", async () => {
        const node = sensor("wait", {
            predicate: () => true,
            pokeIntervalMs: 1000,
        });

        expect(node.config).toMatchObject({
            role: "waiter",
            pokeIntervalMs: 1000,
        });
        await expect(
            Promise.resolve(
                implementationOf(node).run({
                    key: "wait",
                })
            )
        ).resolves.toBeTruthy();
    });

    it("builds a delay without code", () => {
        const node = delay("settle", { durationMs: 500 });

        expect(node.type).toBe("delay");
        expect(node.config).toMatchObject({
            role: "waiter",
            durationMs: 500,
        });
        expect(node.implementation).toBeUndefined();
    });

    it("maps a short-circuit condition to run or skip", async () => {
        const node = shortCircuit("gate", { condition: () => false });

        expect(node.config).toMatchObject({
            role: "router",
            branches: ["run", "skip"],
        });
        await expect(
            Promise.resolve(
                implementationOf(node).run({
                    key: "gate",
                })
            )
        ).resolves.toBe("skip");
    });

    it("builds a trigger without code", () => {
        const node = trigger("launch", { dagId: "nightly" });

        expect(node.config).toMatchObject({
            role: "compute",
            dagId: "nightly",
            waitForCompletion: false,
        });
        expect(node.implementation).toBeUndefined();
    });

    it("hashes every preset from its behavior and config", async () => {
        const nodes = [
            task("extract", { run: () => 1 }),
            branch("route", {
                branches: ["us", "eu"] as const,
                choose: () => "us",
            }),
            sensor("wait", { predicate: () => true }),
            delay("settle", { durationMs: 500 }),
            shortCircuit("gate", { condition: () => true }),
            trigger("launch", { dagId: "nightly" }),
        ];

        const hashes = await Promise.all(nodes.map((node) => node.hash()));

        for (const hash of hashes) {
            expect(hash).toMatch(SHA256_HEX);
        }

        expect(new Set(hashes).size).toBe(nodes.length);
    });

    it("changes each preset hash when its important field changes", async () => {
        const pairs = [
            [task("a", { run: () => 1 }), task("a", { run: () => 2 })],
            [
                branch("a", {
                    branches: ["us", "eu"] as const,
                    choose: () => "us",
                }),
                branch("a", {
                    branches: ["us", "eu"] as const,
                    choose: () => "eu",
                }),
            ],
            [
                sensor("a", { predicate: () => true }),
                sensor("a", { predicate: () => false }),
            ],
            [delay("a", { durationMs: 500 }), delay("a", { durationMs: 100 })],
            [
                shortCircuit("a", { condition: () => true }),
                shortCircuit("a", { condition: () => false }),
            ],
            [
                trigger("a", { dagId: "nightly" }),
                trigger("a", { dagId: "hourly" }),
            ],
        ] as const;

        const comparisons = await Promise.all(
            pairs.map(async ([left, right]) => {
                const leftHash = await left.hash();

                return leftHash === (await right.hash());
            })
        );

        expect(comparisons).not.toContain(true);
    });

    it("ignores the key and description in a preset hash", async () => {
        const first = task("extract", {
            description: "Raw source",
            run: () => 1,
        });

        const second = task("load", {
            description: "Stored result",
            run: () => 1,
        });

        await expect(second.hash()).resolves.toBe(await first.hash());
    });

    it("validates preset keys and timing", () => {
        expect(() => task("bad key", { run: () => 1 })).toThrow(/Node key/u);
        expect(() => delay("d", { durationMs: -1 })).toThrow(/greater than/u);
        expect(() =>
            sensor("s", { predicate: () => true, pokeIntervalMs: 0 })
        ).toThrow(/greater than 0/u);
        expect(() => trigger("t", { dagId: "bad id" })).toThrow(/DAG id/u);
    });

    it("types the config of each preset", () => {
        const taskNode = task("extract", { run: () => 1 });
        expectTypeOf(taskNode.config).toEqualTypeOf<TaskConfig>();
        expectTypeOf(taskNode.config.role).toEqualTypeOf<"compute">();
        expectTypeOf(taskNode.config.retries).toEqualTypeOf<
            number | undefined
        >();
        // @ts-expect-error a task config has no dagId
        expect(taskNode.config.dagId).toBeUndefined();

        const branchNode = branch("route", {
            branches: ["us", "eu"] as const,
            choose: () => "us",
        });

        expectTypeOf(branchNode.config).toEqualTypeOf<BranchConfig>();
        expectTypeOf(branchNode.config.role).toEqualTypeOf<"router">();
        expectTypeOf(branchNode.config.branches).toEqualTypeOf<
            readonly string[] | undefined
        >();

        const sensorNode = sensor("wait", { predicate: () => true });
        expectTypeOf(sensorNode.config).toEqualTypeOf<SensorConfig>();
        expectTypeOf(sensorNode.config.pokeIntervalMs).toEqualTypeOf<
            number | undefined
        >();

        const delayNode = delay("settle", { durationMs: 500 });
        expectTypeOf(delayNode.config).toEqualTypeOf<DelayConfig>();
        expectTypeOf(delayNode.config.durationMs).toEqualTypeOf<number>();

        const shortCircuitNode = shortCircuit("gate", {
            condition: () => true,
        });

        expectTypeOf(
            shortCircuitNode.config
        ).toEqualTypeOf<ShortCircuitConfig>();
        expectTypeOf(shortCircuitNode.config.branches).toEqualTypeOf<
            readonly ["run", "skip"]
        >();

        const triggerNode = trigger("launch", { dagId: "nightly" });
        expectTypeOf(triggerNode.config).toEqualTypeOf<TriggerConfig>();
        expectTypeOf(triggerNode.config.dagId).toEqualTypeOf<string>();
        expectTypeOf(
            triggerNode.config.waitForCompletion
        ).toEqualTypeOf<boolean>();
    });

    it("registers a typed preset in a DAG", () => {
        const extract = task("extract", { run: () => 1 });
        const dag = createDAG("etl").parse`${extract}`;

        expect(dag.has("extract")).toBeTruthy();
    });

    it("types the task result from its output schema", async () => {
        const node = task("extract", {
            output: schema<number>(),
            run: (ctx) => {
                expectTypeOf(ctx.key).toEqualTypeOf<"extract">();

                return 1;
            },
        });

        expectTypeOf(implementationOf(node).run)
            .parameter(0)
            .toEqualTypeOf<NodeContext<"extract">>();
        expectTypeOf(implementationOf(node).run).returns.toEqualTypeOf<
            MaybePromise<number>
        >();
        await expect(
            Promise.resolve(implementationOf(node).run({ key: "extract" }))
        ).resolves.toBe(1);
    });

    it("narrows branch names to the declared tuple", () => {
        const node = branch("route", {
            branches: ["us", "eu"] as const,
            choose: () => "us",
        });

        expect(node.key).toBe("route");

        branch("route", {
            branches: ["us", "eu"] as const,
            // @ts-expect-error "apac" is not a declared branch
            choose: () => "apac",
        });
    });
});
