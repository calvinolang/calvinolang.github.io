import { PassThrough, Writable } from "node:stream";
import { describe, expect, it } from "vitest";
import { avviaConsole } from "../src/console.js";

function creaStreamTest() {
  const input = new PassThrough();
  let outStr = "";
  let errStr = "";
  const output = new Writable({
    write(chunk, _enc, cb) {
      outStr += chunk.toString();
      cb();
    },
  });
  const errorOutput = new Writable({
    write(chunk, _enc, cb) {
      errStr += chunk.toString();
      cb();
    },
  });
  return {
    input,
    output,
    errorOutput,
    out: () => outStr,
    err: () => errStr,
  };
}

describe("Console interattiva @calvino/cli (US3 / SC-004)", () => {
  it("valuta espressioni, ricorda variabili, omette ↳ nullo su stampa e supporta blocchi multiriga", async () => {
    const io = creaStreamTest();
    const promessa = avviaConsole({
      input: io.input,
      output: io.output,
      errorOutput: io.errorOutput,
      colori: false,
      isTTY: false,
    });

    io.input.write("2 + 2\n");
    io.input.write("costante x = 10\n");
    io.input.write("stampa(x * 2)\n");
    io.input.write("funzione raddoppia(n: numero): numero {\n");
    io.input.write("  ritorna n * 2\n");
    io.input.write("}\n");
    io.input.write("raddoppia(x)\n");
    io.input.write("x = 99\n"); // errore: costante
    io.input.write("x\n"); // stato preservato!
    io.input.write("/esci\n");
    io.input.end();

    const codice = await promessa;
    expect(codice).toBe(0);

    const out = io.out();
    const err = io.err();
    expect(out).toContain("Console interattiva");
    expect(out).toContain("↳ 4");
    expect(out).toContain("20\n");
    expect(out).not.toContain("↳ nullo");
    expect(out).toContain("↳ 20");
    expect(out).toContain("↳ 10");
    expect(out).toContain("A presto!");
    expect(err).toContain("costante");
    expect(out).not.toMatch(/\x1b\[/);
  });

  it("gestisce /aiuto, /carica, /esegui con rilettura da disco senza ridichiarazioni, /pulisci, /azzera e comandi sconosciuti", async () => {
    const io = creaStreamTest();
    let contenutoFile = 'costante saluto = "versione 1"\nstampa(saluto)';

    const leggiFile = async (percorso: string) => {
      if (percorso === "demo.calvino") {
        return contenutoFile;
      }
      throw new Error("ENOENT");
    };

    const promessa = avviaConsole({
      input: io.input,
      output: io.output,
      errorOutput: io.errorOutput,
      colori: false,
      isTTY: false,
      leggiFile,
    });

    io.input.write("/aiuto\n");
    io.input.write("/esegui\n"); // nessun file caricato
    io.input.write("/aiut\n"); // suggerimento comando simile
    io.input.write("/carica demo.calvino\n");
    io.input.write("/esegui\n");
    io.input.write("saluto\n");

    // Attende l'elaborazione della prima esecuzione prima di modificare il file su disco
    await new Promise((r) => setTimeout(r, 40));
    contenutoFile = 'costante saluto = "versione 2"\nstampa(saluto)';

    io.input.write("/esegui\n"); // rilegge dal disco e non va in errore sulla costante!
    io.input.write("saluto\n");
    io.input.write("/pulisci\n");
    io.input.write("/azzera\n");
    io.input.write("saluto\n"); // ora non definita
    io.input.end(); // simula Ctrl+D

    const codice = await promessa;
    expect(codice).toBe(0);

    const out = io.out();
    const err = io.err();
    expect(out).toContain("/carica <percorso>");
    expect(out).toContain("File caricato: demo.calvino (2 righe)");
    expect(out).toContain("versione 1");
    expect(out).toContain('↳ "versione 1"');
    expect(out).toContain("versione 2");
    expect(out).toContain('↳ "versione 2"');
    expect(out).toContain("Sessione azzerata");
    expect(out).toContain("A presto!");

    expect(err).toContain("Nessun file caricato");
    expect(err).toContain("Forse intendevi '/aiuto'?");
    expect(err).toContain("'saluto' non è stato dichiarato");
  });
});
