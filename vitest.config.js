import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/*.js", "test/agents/*.js"],
    // Starting a JVM-based host like Nashorn might take longer than the default 5s timeout
    testTimeout: 15_000,
  },
});
