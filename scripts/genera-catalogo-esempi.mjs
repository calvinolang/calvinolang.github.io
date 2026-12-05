import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const radiceRepo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const percorsoCatalogo = resolve(radiceRepo, "esempi/catalogo.json");
const percorsoOutput = resolve(radiceRepo, "packages/nucleo/src/esempi/datiCatalogo.ts");

const CATEGORIE_VALIDE = new Set([
  "matematica",
  "informatica",
  "fisica",
  "biologia",
  "cosmicomiche",
]);
const LIVELLI_VALIDI = new Set(["base", "intermedio", "avanzato"]);
const MODALITA_VALIDE = new Set(["testo", "grafica", "agenti"]);

const dati = JSON.parse(readFileSync(percorsoCatalogo, "utf8"));
if (!Array.isArray(dati.categorie) || !Array.isArray(dati.esempi)) {
  throw new Error("esempi/catalogo.json deve contenere gli array 'categorie' ed 'esempi'.");
}

const idVisti = new Set();
const esempiCompleti = dati.esempi.map((voce) => {
  if (typeof voce.id !== "string" || !/^[a-z0-9_]+$/.test(voce.id)) {
    throw new Error(`Identificatore esempio non valido: '${voce.id}'.`);
  }
  if (idVisti.has(voce.id)) {
    throw new Error(`Identificatore esempio duplicato: '${voce.id}'.`);
  }
  idVisti.add(voce.id);

  if (!CATEGORIE_VALIDE.has(voce.categoria)) {
    throw new Error(`Categoria non valida per '${voce.id}': '${voce.categoria}'.`);
  }
  if (!LIVELLI_VALIDI.has(voce.livello)) {
    throw new Error(`Livello non valido per '${voce.id}': '${voce.livello}'.`);
  }
  if (!MODALITA_VALIDE.has(voce.modalita)) {
    throw new Error(`Modalità non valida per '${voce.id}': '${voce.modalita}'.`);
  }
  if (voce.categoria === "cosmicomiche") {
    const rif = voce.riferimento;
    if (!rif || !rif.racconto || !rif.libro || !rif.ideaScientifica) {
      throw new Error(
        `L'esempio Cosmicomiche '${voce.id}' deve definire riferimento.racconto, riferimento.libro e riferimento.ideaScientifica.`,
      );
    }
  } else if (voce.riferimento !== undefined) {
    throw new Error(
      `Solo gli esempi della categoria 'cosmicomiche' possono avere il campo riferimento ('${voce.id}').`,
    );
  }

  const percorsoAssoluto = resolve(radiceRepo, voce.percorsoFile);
  const sorgente = readFileSync(percorsoAssoluto, "utf8").replace(/\r\n/g, "\n");
  return {
    ...voce,
    sorgente,
  };
});

const contenutoTs = [
  "// FILE GENERATO AUTOMATICAMENTE da scripts/genera-catalogo-esempi.mjs",
  "// Non modificare a mano: modifica i file in esempi/ e rilancia lo script.",
  'import type { CategoriaEsempio, EsempioDidattico } from "./tipiCatalogo.js";',
  "",
  `export const CATEGORIE_ESEMPI: readonly CategoriaEsempio[] = ${JSON.stringify(dati.categorie, null, 2)};`,
  "",
  `export const CATALOGO_ESEMPI: readonly EsempioDidattico[] = ${JSON.stringify(esempiCompleti, null, 2)};`,
  "",
].join("\n");

writeFileSync(percorsoOutput, contenutoTs, "utf8");
console.log(
  `Generato ${percorsoOutput} con ${dati.categorie.length} categorie e ${esempiCompleti.length} esempi.`,
);
