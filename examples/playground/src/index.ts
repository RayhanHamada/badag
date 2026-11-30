import { buildPricingDAG } from "./pipeline";

const definition = buildPricingDAG();

console.log(`Daily pricing playground
DAG: ${definition.name}
Description: ${definition.description ?? "(none)"}
Expressions: ${definition.expressions.length}`);

for (const expression of definition.expressions) {
    const operands = expression.operands.map((operand) =>
        "key" in operand
            ? operand.key
            : `[${operand.map((node) => node.key).join(", ")}]`
    );

    console.log(`- ${operands.join(" -> ")}`);
}
