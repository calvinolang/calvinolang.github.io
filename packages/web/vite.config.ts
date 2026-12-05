import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const cartellaWeb = fileURLToPath(new URL(".", import.meta.url));
const radiceMonorepo = resolve(cartellaWeb, "../..");

export default defineConfig({
  root: cartellaWeb,
  base: "./",
  resolve: {
    alias: {
      "@calvino/nucleo": resolve(radiceMonorepo, "packages/nucleo/src/index.ts"),
    },
  },
  build: {
    outDir: resolve(cartellaWeb, "dist"),
    emptyOutDir: true,
    target: "es2022",
  },
});
