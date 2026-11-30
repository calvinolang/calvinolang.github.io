import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { esegui, formattaDiagnosticaTesto } from "../../src/index.js";

interface SpecificaErroreAtteso {
  readonly codice: string;
  readonly categoria: string;
  readonly riga: number;
  readonly colonna: number;
  readonly messaggioContiene: string;
  readonly suggerimentoContiene: string;
  readonly maxPassiEsecuzione?: number;
  readonly maxProfonditaRicorsione?: number;
}

const GERGO_INGLESE_VIETATO = [
  "SyntaxError",
  "TypeError",
  "ReferenceError",
  "RangeError",
  "undefined",
  "NaN",
  "Infinity",
  "Stack trace",
];

const dirCorrente = fileURLToPath(new URL(".", import.meta.url));
const dirErrori = resolve(dirCorrente, "errori");

const fileErrori = readdirSync(dirErrori)
  .filter((f) => f.endsWith(".calvino"))
  .sort();

describe("Programmi .calvino con errori attesi (SC-003 / Principio V)", () => {
  it("copre tutte le categorie di errore previste", () => {
    expect(fileErrori.length).toBeGreaterThanOrEqual(16);
  });

  for (const nomeFile of fileErrori) {
    it(`produce diagnostica italiana corretta per ${nomeFile}`, () => {
      const percorso = join(dirErrori, nomeFile);
      const percorsoSpec = percorso.replace(/\.calvino$/, ".errore.json");
      const sorgente = readFileSync(percorso, "utf8");
      const atteso = JSON.parse(readFileSync(percorsoSpec, "utf8")) as SpecificaErroreAtteso;

      const res = esegui(sorgente, {
        origine: nomeFile,
        maxPassiEsecuzione: atteso.maxPassiEsecuzione ?? 50_000,
        maxProfonditaRicorsione: atteso.maxProfonditaRicorsione ?? 100,
      });

      expect(res.successo).toBe(false);
      expect(res.errori.length).toBeGreaterThanOrEqual(1);

      const err = res.errori[0];
      expect(err.codice).toBe(atteso.codice);
      expect(err.categoria).toBe(atteso.categoria);
      expect(err.riga).toBe(atteso.riga);
      expect(err.colonna).toBe(atteso.colonna);
      expect(err.messaggio).toContain(atteso.messaggioContiene);
      expect(err.suggerimento).toContain(atteso.suggerimentoContiene);

      const formattato = formattaDiagnosticaTesto(err);
      for (const vietato of GERGO_INGLESE_VIETATO) {
        expect(formattato).not.toContain(vietato);
      }
    });
  }
});
