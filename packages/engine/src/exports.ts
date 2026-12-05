import { schema } from "@badag/db-schema/orchestrator-db";
// @ts-expect-error asd
import migrations from "@badag/db-schema/orchestrator-db/migrations";
import { actor } from "rivetkit";
import { db } from "rivetkit/db/drizzle";

export const TaskOrchestratorDO = actor({
    db: db({ migrations, schema }),
});
