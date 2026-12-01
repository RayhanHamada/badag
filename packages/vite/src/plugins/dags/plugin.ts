import path from "node:path";

import type { DevEnvironment, Plugin } from "vite";

import type { DagSource, PluginContext } from "../../context";
import {
    BUNDLE_DIR,
    buildDagBundle,
    dagInputPatterns,
    evaluateDagBundle,
    scanDagEntries,
} from "./bundle";

interface DagDev {
    readonly environment: DevEnvironment;
    readonly isEntry: (file: string) => boolean;
    readonly isWatched: (file: string) => boolean;
    readonly rebuild: () => Promise<void>;
}

/**
 * Bundles the DAG entries with Vite into `BUNDLE_DIR`, evaluates every entry
 * chunk, and publishes the definitions on `PluginContext.dags`.
 *
 * Entries are the Vite config's `input`, or `src/dags/*.{ts,js}` when unset.
 * HMR rebuilds and re-evaluates when an entry or a module inlined into the
 * bundle changes.
 */
export const dagsPlugin = (context: PluginContext): Plugin => {
    let dev: DagDev | undefined;
    let queue: Promise<void> = Promise.resolve();

    const schedule = (task: () => Promise<void>): Promise<void> => {
        queue = queue.then(task);

        return queue;
    };

    return {
        name: "badag-dags",
        apply: "serve",
        configureServer(server) {
            const { logger, root } = server.config;
            const environment = server.environments.ssr;
            const patterns = dagInputPatterns(server.config.input);

            let watched: ReadonlySet<string> = new Set();
            let buildId = 0;

            const isWatched = (file: string): boolean => watched.has(file);

            const isEntry = (file: string): boolean => {
                try {
                    return scanDagEntries(root, patterns).includes(file);
                } catch {
                    // A broken pattern surfaces on the next rebuild.
                    return false;
                }
            };

            const report = (sources: readonly DagSource[]): void => {
                const definitions = [
                    ...new Set(sources.flatMap((source) => source.definitions)),
                ];

                if (definitions.length === 0) {
                    logger.info(
                        `[badag] no DAG definitions matched ${patterns.join(", ")}`
                    );

                    return;
                }

                const names = definitions.map(({ name }) => name).join(", ");

                logger.info(
                    `[badag] ${definitions.length} DAG(s) from ${sources.length} entry file(s) in ${BUNDLE_DIR}: ${names}`
                );
            };

            const rebuild = async (): Promise<void> => {
                try {
                    const files = scanDagEntries(root, patterns);

                    buildId += 1;

                    const entries = await buildDagBundle(server.config, files);
                    const sources: DagSource[] = [];
                    const modules = new Set(files);

                    /* eslint-disable no-await-in-loop -- one chunk at a time keeps the reported order stable. */
                    for (const entry of entries) {
                        for (const module of entry.modules) {
                            if (!module.includes("/node_modules/")) {
                                modules.add(module);
                            }
                        }

                        try {
                            sources.push({
                                file: entry.file,
                                definitions: await evaluateDagBundle(
                                    entry.output,
                                    buildId
                                ),
                            });
                        } catch (error) {
                            logger.error(
                                `[badag] failed to evaluate bundled ${path.relative(
                                    root,
                                    entry.file
                                )}: ${String(error)}`
                            );
                        }
                    }
                    /* eslint-enable no-await-in-loop */

                    context.dags = sources;
                    watched = modules;
                    report(sources);
                } catch (error) {
                    logger.error(
                        `[badag] failed to build DAG bundle: ${String(error)}`
                    );
                }
            };

            dev = { environment, isEntry, isWatched, rebuild };

            void schedule(rebuild);
        },
        async hotUpdate({ file, type }) {
            const current = dev;

            if (
                current === undefined ||
                this.environment !== current.environment
            ) {
                return;
            }

            const affected =
                type === "update"
                    ? current.isWatched(file)
                    : current.isEntry(file) || current.isWatched(file);

            if (!affected) {
                return;
            }

            await schedule(current.rebuild);

            // The plugin rebuilt and re-evaluated the bundle, so Vite need not
            // also reload the dev program for this module.
            return [];
        },
    };
};
