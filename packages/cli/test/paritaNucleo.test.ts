import { Writable } from "node:stream";
import { describe, expect, it } from "vitest";
import { esegui, formattaDiagnosticaTesto } from "@calvino/nucleo";
import { eseguiCli } from "../src/cli.js";

function creaBuffer() {
  let testo = "";
  const stream = new Writable({
    write(chunk, _enc, cb) {
      testo += chunk.toString();
      cb();
    },
  });
  return { stream, testo: () => testo };
}

describe("Parità integrale tra @calvino/nucleo isolato e @calvino/cli (US4 / SC-006)", () => {
  const programmiValidi: Record<string, string> = {
    "calcolo.calvino": `
costante numeri = intervallo(1, 5)
costante somma = numeri.riduci((a, b) => a + b, 0)
stampa("Somma:", somma)
`,
    "chiusure.calvino": `
funzione moltiplicatore(k: numero) {
  ritorna (x: numero): numero => x * k
}
costante perTre = moltiplicatore(3)
stampa(perTre(7))
`,
  };

  const programmiErrati: Record<string, string> = {
    "errore_tipo.calvino": 'costante x: numero = "ciao"',
    "errore_oop.calvino": "class Animale {}",
    "errore_runtime.calvino": "stampa(10 / 0)",
  };

  it("produce stampe identiche tra nucleo isolato e CLI sui programmi validi", async () => {
    for (const [nome, sorgente] of Object.entries(programmiValidi)) {
      const resNucleo = esegui(sorgente, { origine: nome });
      const out = creaBuffer();
      const err = creaBuffer();

      const codice = await eseguiCli([nome], {
        output: out.stream,
        errorOutput: err.stream,
        colori: false,
        leggiFile: async () => sorgente,
      });

      expect(resNucleo.successo).toBe(true);
      expect(codice).toBe(0);
      expect(out.testo()).toBe(`${resNucleo.stampe.join("\n")}\n`);
      expect(err.testo()).toBe("");
    }
  });

  it("produce diagnostiche testuali identiche tra nucleo isolato e CLI sui programmi errati", async () => {
    for (const [nome, sorgente] of Object.entries(programmiErrati)) {
      const resNucleo = esegui(sorgente, { origine: nome });
      const out = creaBuffer();
      const err = creaBuffer();

      const codice = await eseguiCli([nome], {
        output: out.stream,
        errorOutput: err.stream,
        colori: false,
        leggiFile: async () => sorgente,
      });

      expect(resNucleo.successo).toBe(false);
      expect(codice).toBe(1);
      const atteso = `${resNucleo.errori.map((d) => formattaDiagnosticaTesto(d)).join("\n")}\n`;
      expect(err.testo()).toBe(atteso);
    }
  });
});
