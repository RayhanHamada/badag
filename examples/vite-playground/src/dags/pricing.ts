import { dag, task } from "@badag/sdk";

const extract = task("extract", {
    description: "Read the vendor price drop",
    run: () => [{ region: "us", price: 120 }],
});

const load = task("load", {
    description: "Write the priced rows",
    run: () => "loaded",
});

export default dag(
    {
        name: "pricingg",
        description: "Price the daily vendor droppp.",
    },
    ($) => $`${extract} >> ${load}`
);
