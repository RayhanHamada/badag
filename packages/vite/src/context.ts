import type { DagDefinition } from "@badag/sdk";

/** One DAG module and the definitions it exported. */
export interface DagSource {
    /** Absolute path of the source module. */
    readonly file: string;
    /** Definitions the module exported, in export order. */
    readonly definitions: readonly DagDefinition[];
}

export interface PluginContextOptions {
    prefix: string;
    uiDir: string;
}

/**
 * Shared configuration and discovered state for one `badag()` plugin set.
 *
 * Passing the same instance to every plugin lets them read the same prefix and
 * dashboard directory without module-level state.
 */
export class PluginContext {
    readonly prefix: string;
    readonly uiDir: string;
    /** DAG sources discovered in dev; replaced on every bundle rebuild. */
    dags: readonly DagSource[] = [];

    constructor({ prefix, uiDir }: PluginContextOptions) {
        this.prefix = prefix;
        this.uiDir = uiDir;
    }
}
