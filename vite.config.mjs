import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  build: { outDir: "build" },
  lint: {
    plugins: ["eslint", "typescript", "react", "jsx-a11y"],
    env: { browser: true },
    rules: {
      "eslint/no-unused-vars": ["error", { ignoreRestSiblings: true }],
      "react/rules-of-hooks": "error",
      "react/exhaustive-deps": "warn",
      "jsx-a11y/control-has-associated-label": "off",
      "jsx-a11y/prefer-tag-over-role": "off"
    }
  }
});
