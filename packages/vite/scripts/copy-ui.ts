import { cp, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../../dashboard/dist", import.meta.url));
const target = fileURLToPath(new URL("../dist/ui", import.meta.url));

await rm(target, { force: true, recursive: true });

await cp(source, target, { recursive: true });
