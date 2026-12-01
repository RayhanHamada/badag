export interface PluginContextOptions {
    prefix: string;
    uiDir: string;
}

/**
 * Shared configuration for one `badag()` plugin pair.
 *
 * Passing the same instance to every plugin lets them read the same prefix and
 * dashboard directory without module-level state.
 */
export class PluginContext {
    readonly prefix: string;
    readonly uiDir: string;

    constructor({ prefix, uiDir }: PluginContextOptions) {
        this.prefix = prefix;
        this.uiDir = uiDir;
    }
}
