import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// The demonstration page is served under a strict policy, so a component that needs inline
// styles, inline scripts or eval fails the browser tests.
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

export default defineConfig({
  root: "examples",
  plugins: [react()],
  build: { outDir: "../dist-demo", emptyOutDir: true, assetsInlineLimit: 0 },
  preview: { headers: { "Content-Security-Policy": CSP } },
  test: {
    root: ".",
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test-setup.ts"],
  },
});
