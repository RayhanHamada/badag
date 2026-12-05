import { defineConfig } from "drizzle-kit";

// Migrations for the main database: DAGs, revisions, tasks, edges, and runs.
export default defineConfig({
    dialect: "sqlite",
    driver: "durable-sqlite",
    schema: "./src/main-db/schema.ts",
    out: "./src/main-db/migrations",
});
