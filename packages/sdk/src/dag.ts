import type { WiringOperand } from "@badag/dialect-airflow";

/**
 * One captured Airflow wiring expression.
 *
 * The template segments and interpolated operands are kept verbatim. Nothing
 * is parsed, registered, or checked here; a later compiler owns those steps.
 */
export interface AirflowExpression {
    readonly segments: TemplateStringsArray;
    readonly operands: readonly WiringOperand[];
}

/** Tagged template that captures one Airflow wiring expression. */
export type AirflowExpressionTag = (
    segments: TemplateStringsArray,
    ...operands: readonly WiringOperand[]
) => AirflowExpression;

/**
 * The second argument to `dag`.
 *
 * It receives the expression tag and returns one expression or a list of
 * them. Calling the tag only records data; it does not touch a DAG.
 */
export type DagExpression = (
    expression: AirflowExpressionTag
) => AirflowExpression | readonly AirflowExpression[];

/** Metadata for a logical DAG definition. */
export interface DagOptions {
    /**
     * The DAG's declared name.
     */
    readonly name: string;
    /**
     * Optional human-readable description.
     */
    readonly description?: string;
}

/**
 * A logical DAG declaration: metadata plus captured wiring expressions.
 *
 * This is deliberately inert. Task registration, validation, checking, and
 * compilation happen downstream, so the authoring surface owns no builder.
 */
export interface DagDefinition {
    readonly name: string;
    readonly description?: string;
    readonly expressions: readonly AirflowExpression[];
}

const captureExpression: AirflowExpressionTag = (segments, ...operands) =>
    Object.freeze({
        segments,
        operands: Object.freeze([...operands]),
    });

/**
 * Describe a DAG from metadata and Airflow wiring expressions.
 *
 * ```ts
 * const pricing = dag(
 *   { name: "daily-pricing", description: "Prices the daily vendor drop" },
 *   ($) => [
 *     $`${sourceReady} >> ${extract} >> ${route}`,
 *     $`${route} >> ${[us, eu]}`,
 *     $`${[us, eu]} >> ${publish}`,
 *   ],
 * );
 * ```
 */
export function dag(
    options: DagOptions,
    expression: DagExpression
): DagDefinition {
    const described = expression(captureExpression);

    const expressions: readonly AirflowExpression[] = Array.isArray(described)
        ? described
        : [described];

    const definition = {
        name: options.name,
        expressions: Object.freeze([...expressions]),
    };

    if (options.description === undefined) {
        return Object.freeze(definition);
    }

    return Object.freeze({
        ...definition,
        description: options.description,
    });
}
