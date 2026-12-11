import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Les tests d'intégration vident et recréent la même base : jamais en parallèle.
    fileParallelism: !process.env.TEST_DATABASE_URL,
  },
});
