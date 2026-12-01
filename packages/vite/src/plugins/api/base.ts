import type { RouterContract } from "@orpc/contract";
import { implement } from "@orpc/server";

/**
 * Base implementer for contract-first procedures. Apply shared context,
 * config, and middleware here.
 */
export const baseOs = <TContract extends RouterContract>(contract: TContract) =>
    implement(contract);
