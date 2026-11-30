import { branch, dag, sensor, task } from "@badag/sdk";
import type { DagDefinition } from "@badag/sdk";

export const REGIONS = ["us", "eu"] as const;

/**
 * Author the daily-pricing DAG. Edit this file to experiment with the
 * Airflow dialect.
 */
export function buildPricingDAG(): DagDefinition {
    const sourceReady = sensor("source-ready", {
        description: "Wait for the vendor price drop",
        predicate: () => true,
        pokeIntervalMs: 60_000,
    });

    const extract = task("extract", {
        config: { owner: "pricing" },
        run: async () => [
            { region: "us", price: 120 },
            { region: "eu", price: 110 },
        ],
    });

    const route = branch("route", {
        branches: REGIONS,
        choose: () => "us",
    });

    const us = task("us", { run: () => "priced US" });
    const eu = task("eu", { run: () => "priced EU" });

    const publish = task("publish", {
        description: "Publish the selected region",
        triggerRule: "none_failed_min_one_success",
        run: () => "published",
    });

    return dag(
        {
            description: "Price the daily vendor drop per region.",
            name: "daily-pricing",
        },
        ($) => [
            $`${sourceReady} >> ${extract} >> ${route}`,
            $`${route} >> ${[us, eu]}`,
            $`${[us, eu]} >> ${publish}`,
        ]
    );
}
