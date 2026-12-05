import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const radiceRepo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dirDistWeb = resolve(radiceRepo, "packages/web/dist");
const indexSorgente = resolve(dirDistWeb, "index.html");
const assetsSorgente = resolve(dirDistWeb, "assets");

if (!existsSync(indexSorgente) || !existsSync(assetsSorgente)) {
  throw new Error(
    "Build web mancante in packages/web/dist/. Esegui prima: npm run build --workspace=@calvino/web",
  );
}

const indexDest = resolve(radiceRepo, "index.html");
const assetsDest = resolve(radiceRepo, "assets");

rmSync(assetsDest, { recursive: true, force: true });
mkdirSync(assetsDest, { recursive: true });
cpSync(indexSorgente, indexDest);
cpSync(assetsSorgente, assetsDest, { recursive: true });

console.log(`Sito statico pubblicato alla radice: ${indexDest} e ${assetsDest}`);
