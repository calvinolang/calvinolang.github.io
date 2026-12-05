import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const cartellaVscode = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const radiceMonorepo = resolve(cartellaVscode, "../..");
const percorsoOut = resolve(cartellaVscode, "dist/estensione.cjs");

mkdirSync(dirname(percorsoOut), { recursive: true });

await build({
  entryPoints: [resolve(cartellaVscode, "src/estensione.ts")],
  outfile: percorsoOut,
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node20",
  sourcemap: true,
  external: ["vscode"],
  alias: {
    "@calvino/nucleo": resolve(radiceMonorepo, "packages/nucleo/src/index.ts"),
  },
});

console.log(`Bundle estensione VS Code generato: ${percorsoOut}`);
