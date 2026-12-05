import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  creaDriverGraficoRegistratore,
  creaSessione,
  formattaDiagnosticaTesto,
} from "../../src/index.js";

interface SpecificaErroreGrafico {
  readonly codice: string;
  readonly categoria: string;
  readonly riga: number;
  readonly colonna: number;
  readonly messaggioContiene: string;
  readonly suggerimentoContiene: string;
  readonly eseguiFotogramma?: boolean;
  readonly maxPassiEsecuzione?: number;
}

const GERGO_INGLESE_VIETATO = [
  "SyntaxError",
  "TypeError",
  "ReferenceError",
  "undefined",
  "NaN",
  "Infinity",
  "p5.",
  "createCanvas",
  "background",
  "strokeWeight",
];

const dirCorrente = fileURLToPath(new URL(".", import.meta.url));
const dirValidi = resolve(dirCorrente, "grafica/validi");
const dirErrori = resolve(dirCorrente, "grafica/errori");

const fileValidi = readdirSync(dirValidi)
  .filter((f) => f.endsWith(".calvino"))
  .sort();

const fileErrori = readdirSync(dirErrori)
  .filter((f) => f.endsWith(".calvino"))
  .sort();

describe("Programmi .calvino grafici validi (SC-002 / Principio V)", () => {
  it("contiene programmi grafici di esempio", () => {
    expect(fileValidi.length).toBeGreaterThanOrEqual(3);
  });

  for (const nomeFile of fileValidi) {
    it(`esegue correttamente ${nomeFile}`, () => {
      const percorso = join(dirValidi, nomeFile);
      const sorgente = readFileSync(percorso, "utf8");
      const atteso = readFileSync(percorso.replace(/\.calvino$/, ".atteso.txt"), "utf8")
        .replace(/\r\n/g, "\n")
        .trimEnd();

      const driver = creaDriverGraficoRegistratore();
      const sessione = creaSessione({ driverGrafico: driver });
      const res = sessione.eseguiFile(sorgente, { origine: nomeFile });

      expect(res.errori, `Errori imprevisti in ${nomeFile}`).toEqual([]);
      expect(res.successo).toBe(true);
      expect(res.stampe.join("\n")).toBe(atteso);
      expect(driver.haCreatoTela()).toBe(true);

      // Se ha animazione registrata, verifica esecuzione fluida di 2 fotogrammi
      if (sessione.statoGrafico().haAnimazione) {
        expect(sessione.eseguiFotogramma().successo).toBe(true);
        expect(sessione.eseguiFotogramma().successo).toBe(true);
        expect(sessione.statoGrafico().fotogramma).toBe(2);
      }

      expect(driver.comandi.length).toBeGreaterThanOrEqual(2);
    });
  }
});

describe("Programmi .calvino grafici con errori attesi (SC-003 / Principio V)", () => {
  it("copre tutti i codici di errore grafici previsti", () => {
    expect(fileErrori.length).toBeGreaterThanOrEqual(12);
  });

  for (const nomeFile of fileErrori) {
    it(`produce diagnostica italiana corretta per ${nomeFile}`, () => {
      const percorso = join(dirErrori, nomeFile);
      const sorgente = readFileSync(percorso, "utf8");
      const atteso = JSON.parse(
        readFileSync(percorso.replace(/\.calvino$/, ".errore.json"), "utf8"),
      ) as SpecificaErroreGrafico;

      const driver = creaDriverGraficoRegistratore();
      const sessione = creaSessione({
        driverGrafico: driver,
        maxPassiEsecuzione: atteso.maxPassiEsecuzione ?? 50_000,
      });

      let res = sessione.eseguiFile(sorgente, { origine: nomeFile });
      if (atteso.eseguiFotogramma) {
        expect(res.successo).toBe(true);
        res = sessione.eseguiFotogramma();
        expect(sessione.statoGrafico().animazioneAttiva).toBe(false);
      }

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
