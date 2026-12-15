import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  resolve: {
    extensions: [".tsx", ".ts", ".jsx", ".js", ".json"],
  },
  test: {
    globals: true,
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/shared/lib/**/*.ts"],
      reporter: ["text", "html", "json-summary"],
      thresholds: {
        functions: 100,
      },
    },
  },
});
