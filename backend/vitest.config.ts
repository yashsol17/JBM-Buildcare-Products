import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // These tests hit a real local Postgres database and some deliberately
    // run concurrent operations inside a single test — running test FILES
    // in parallel too would mean two files' fixtures and cleanups stepping
    // on each other's connections for no real speed benefit at this size.
    fileParallelism: false,
    testTimeout: 20_000,
  },
});
