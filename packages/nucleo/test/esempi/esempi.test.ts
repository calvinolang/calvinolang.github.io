import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { esegui } from "../../src/index.js";

const dirCorrente = fileURLToPath(new URL(".", import.meta.url));
const dirValidi = resolve(dirCorrente, "validi");

const fileCalvino = readdirSync(dirValidi)
  .filter((f) => f.endsWith(".calvino"))
  .sort();

describe("Programmi .calvino validi (SC-002 / Principio V)", () => {
  it("contiene programmi di esempio da verificare", () => {
    expect(fileCalvino.length).toBeGreaterThanOrEqual(6);
  });

  for (const nomeFile of fileCalvino) {
    it(`esegue correttamente ${nomeFile}`, () => {
      const percorso = join(dirValidi, nomeFile);
      const percorsoAtteso = percorso.replace(/\.calvino$/, ".atteso.txt");
      const sorgente = readFileSync(percorso, "utf8");
      const atteso = readFileSync(percorsoAtteso, "utf8").replace(/\r\n/g, "\n").trimEnd();

      const res = esegui(sorgente, { origine: nomeFile });
      expect(res.errori, `Errori imprevisti in ${nomeFile}`).toEqual([]);
      expect(res.successo).toBe(true);
      expect(res.stampe.join("\n")).toBe(atteso);
    });
  }
});
