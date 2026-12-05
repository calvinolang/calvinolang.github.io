import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  creaDriverAgentiRegistratore,
  creaSessione,
  formattaDiagnosticaTesto,
} from "../../src/index.js";

interface SpecificaErroreAgenti {
  readonly codice: string;
  readonly categoria: string;
  readonly riga: number;
  readonly colonna: number;
  readonly messaggioContiene: string;
  readonly suggerimentoContiene: string;
  readonly eseguiPasso?: boolean;
  readonly maxPassiEsecuzione?: number;
}

const GERGO_INGLESE_VIETATO = [
  "SyntaxError",
  "TypeError",
  "ReferenceError",
  "undefined",
  "NaN",
  "Infinity",
  "turtles",
  "patches",
  "NetLogo",
];

const dirCorrente = fileURLToPath(new URL(".", import.meta.url));
const dirValidi = resolve(dirCorrente, "agenti/validi");
const dirErrori = resolve(dirCorrente, "agenti/errori");

const fileValidi = readdirSync(dirValidi)
  .filter((f) => f.endsWith(".calvino"))
  .sort();

const fileErrori = readdirSync(dirErrori)
  .filter((f) => f.endsWith(".calvino"))
  .sort();

describe("Simulazioni .calvino ad agenti valide e deterministiche (SC-002 / SC-003)", () => {
  it("contiene simulazioni ad agenti di esempio", () => {
    expect(fileValidi.length).toBeGreaterThanOrEqual(3);
  });

  for (const nomeFile of fileValidi) {
    it(`esegue in modo deterministico ${nomeFile}`, () => {
      const percorso = join(dirValidi, nomeFile);
      const sorgente = readFileSync(percorso, "utf8");
      const atteso = readFileSync(percorso.replace(/\.calvino$/, ".atteso.txt"), "utf8")
        .replace(/\r\n/g, "\n")
        .trimEnd();

      const d1 = creaDriverAgentiRegistratore();
      const s1 = creaSessione({ driverAgenti: d1 });
      const r1 = s1.eseguiFile(sorgente, { origine: nomeFile });

      const d2 = creaDriverAgentiRegistratore();
      const s2 = creaSessione({ driverAgenti: d2 });
      const r2 = s2.eseguiFile(sorgente, { origine: nomeFile });

      expect(r1.errori, `Errori imprevisti in ${nomeFile}`).toEqual([]);
      expect(r1.successo).toBe(true);
      expect(r1.stampe.join("\n")).toBe(atteso);
      // Determinismo bit-a-bit tra due esecuzioni
      expect(r2.stampe).toEqual(r1.stampe);
      expect(d1.haCreatoMondo()).toBe(true);
      expect(d1.ultimaIstantanea).toEqual(d2.ultimaIstantanea);
    });
  }
});

describe("Simulazioni .calvino ad agenti con errori attesi (SC-004 / Principio V)", () => {
  it("copre tutti i codici di errore ad agenti previsti", () => {
    expect(fileErrori.length).toBeGreaterThanOrEqual(12);
  });

  for (const nomeFile of fileErrori) {
    it(`produce diagnostica italiana corretta per ${nomeFile}`, () => {
      const percorso = join(dirErrori, nomeFile);
      const sorgente = readFileSync(percorso, "utf8");
      const atteso = JSON.parse(
        readFileSync(percorso.replace(/\.calvino$/, ".errore.json"), "utf8"),
      ) as SpecificaErroreAgenti;

      const driver = creaDriverAgentiRegistratore();
      const sessione = creaSessione({
        driverAgenti: driver,
        maxPassiEsecuzione: atteso.maxPassiEsecuzione ?? 50_000,
      });

      let res = sessione.eseguiFile(sorgente, { origine: nomeFile });
      if (atteso.eseguiPasso) {
        expect(res.successo).toBe(true);
        res = sessione.eseguiPassoAgenti();
        expect(sessione.statoAgenti().simulazioneAttiva).toBe(false);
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
