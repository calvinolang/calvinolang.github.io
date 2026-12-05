import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { esegui } from "@calvino/nucleo";
import { creaControlloreConsole, type AdattatoreFile } from "../src/index.js";

const dirTest = fileURLToPath(new URL(".", import.meta.url));
const dirValidi = resolve(dirTest, "../../nucleo/test/esempi/validi");
const dirErrori = resolve(dirTest, "../../nucleo/test/esempi/errori");

const adattatoreVuoto: AdattatoreFile = {
  async selezionaFile() {
    return { stato: "annullato" };
  },
  async salvaFile() {
    // non usato
  },
};

const fileValidi = readdirSync(dirValidi)
  .filter((f) => f.endsWith(".calvino"))
  .sort();

const fileErrori = readdirSync(dirErrori)
  .filter((f) => f.endsWith(".calvino"))
  .sort();

describe("Parità 1:1 tra @calvino/web e @calvino/nucleo (SC-002 / Principio III)", () => {
  it("esegue la batteria completa dei programmi validi della Tappa 1", () => {
    expect(fileValidi.length).toBeGreaterThanOrEqual(6);
  });

  for (const nomeFile of fileValidi) {
    it(`produce stampe identiche a @calvino/nucleo per ${nomeFile}`, async () => {
      const sorgente = readFileSync(join(dirValidi, nomeFile), "utf8");
      const esitoNucleo = esegui(sorgente, { origine: nomeFile });

      const ctrl = creaControlloreConsole({ adattatoreFile: adattatoreVuoto });
      ctrl.caricaFileDaOggetto(nomeFile, sorgente);
      await ctrl.inviaTesto("/esegui");

      const stato = ctrl.ottieniStato();
      const stampeWeb = stato.trascrizione
        .filter((v) => v.tipo === "stampa")
        .map((v) => v.testo);
      const erroriWeb = stato.trascrizione.filter((v) => v.tipo === "diagnostica");

      expect(erroriWeb).toEqual([]);
      expect(stampeWeb).toEqual(esitoNucleo.stampe);
    });
  }

  it("esegue la batteria completa dei casi di errore della Tappa 1", () => {
    expect(fileErrori.length).toBeGreaterThanOrEqual(16);
  });

  for (const nomeFile of fileErrori) {
    it(`produce diagnostiche identiche a @calvino/nucleo per ${nomeFile}`, async () => {
      const percorso = join(dirErrori, nomeFile);
      const sorgente = readFileSync(percorso, "utf8");
      const spec = JSON.parse(
        readFileSync(percorso.replace(/\.calvino$/, ".errore.json"), "utf8"),
      ) as {
        maxPassiEsecuzione?: number;
        maxProfonditaRicorsione?: number;
      };

      const opzioniNucleo = {
        maxPassiEsecuzione: spec.maxPassiEsecuzione ?? 50_000,
        maxProfonditaRicorsione: spec.maxProfonditaRicorsione ?? 100,
      };

      const esitoNucleo = esegui(sorgente, {
        ...opzioniNucleo,
        origine: nomeFile,
      });

      // Esegue passando tramite /carica + /esegui (oppure cattura già su /carica se errore statico)
      const ctrl = creaControlloreConsole({
        adattatoreFile: adattatoreVuoto,
        opzioniNucleo,
      });
      ctrl.caricaFileDaOggetto(nomeFile, sorgente);
      if (ctrl.ottieniStato().fileAttivo !== null) {
        await ctrl.inviaTesto("/esegui");
      }

      const diagnosticheWeb = ctrl
        .ottieniStato()
        .trascrizione.filter((v) => v.tipo === "diagnostica")
        .map((v) => v.diagnostica);

      expect(diagnosticheWeb.length).toBeGreaterThanOrEqual(1);
      expect(diagnosticheWeb[0]).toEqual(esitoNucleo.errori[0]);
    });
  }

  it("arresta cicli e ricorsioni infinite al prompt interattivo con diagnostica italiana", async () => {
    const ctrl = creaControlloreConsole({
      adattatoreFile: adattatoreVuoto,
      opzioniNucleo: { maxPassiEsecuzione: 2_000, maxProfonditaRicorsione: 40 },
    });

    await ctrl.inviaTesto("mentre (vero) { }");
    const erroriCiclo = ctrl
      .ottieniStato()
      .trascrizione.filter((v) => v.tipo === "diagnostica");
    expect(erroriCiclo.length).toBe(1);
    expect(erroriCiclo[0].diagnostica.categoria).toBe("Errore di esecuzione");
  });
});
