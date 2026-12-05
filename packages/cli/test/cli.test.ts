import { Writable } from "node:stream";
import { describe, expect, it } from "vitest";
import { VERSIONE_CALVINO } from "@calvino/nucleo";
import { eseguiCli } from "../src/cli.js";

function creaBufferScrivibile() {
  let contenuto = "";
  const stream = new Writable({
    write(chunk, _enc, cb) {
      contenuto += chunk.toString();
      cb();
    },
  });
  return {
    stream,
    testo: () => contenuto,
  };
}

describe("CLI @calvino/cli (esecuzione file e opzioni)", () => {
  it("mostra guida con --aiuto/-h e versione con --versione/-v", async () => {
    const out1 = creaBufferScrivibile();
    const err1 = creaBufferScrivibile();
    expect(await eseguiCli(["--aiuto"], { output: out1.stream, errorOutput: err1.stream, colori: false })).toBe(0);
    expect(out1.testo()).toContain("Uso:");
    expect(out1.testo()).toContain("calvino <file.calvino>");

    const out2 = creaBufferScrivibile();
    expect(await eseguiCli(["-v"], { output: out2.stream, errorOutput: err1.stream, colori: false })).toBe(0);
    expect(out2.testo().trim()).toBe(`Calvino ${VERSIONE_CALVINO}`);
  });

  it("esegue un file .calvino valido, un file vuoto e uno di soli commenti con codice 0", async () => {
    const fileVirtuali: Record<string, string> = {
      "saluto.calvino": 'costante x = 21\nstampa("Risultato:", x * 2)',
      "vuoto.calvino": "",
      "commenti.calvino": "// solo commenti\n/* niente codice */",
      "senza_estensione": 'stampa("funziona")',
    };

    const leggiFile = async (p: string) => {
      if (p in fileVirtuali) return fileVirtuali[p];
      throw new Error("ENOENT");
    };

    const out = creaBufferScrivibile();
    const err = creaBufferScrivibile();
    expect(await eseguiCli(["saluto.calvino"], { output: out.stream, errorOutput: err.stream, colori: false, leggiFile })).toBe(0);
    expect(out.testo()).toBe("Risultato: 42\n");
    expect(err.testo()).toBe("");

    const outVuoto = creaBufferScrivibile();
    expect(await eseguiCli(["vuoto.calvino"], { output: outVuoto.stream, errorOutput: err.stream, colori: false, leggiFile })).toBe(0);
    expect(outVuoto.testo()).toBe("");

    const outComm = creaBufferScrivibile();
    expect(await eseguiCli(["commenti.calvino"], { output: outComm.stream, errorOutput: err.stream, colori: false, leggiFile })).toBe(0);
    expect(outComm.testo()).toBe("");

    const outNoExt = creaBufferScrivibile();
    expect(await eseguiCli(["senza_estensione"], { output: outNoExt.stream, errorOutput: err.stream, colori: false, leggiFile })).toBe(0);
    expect(outNoExt.testo()).toBe("funziona\n");
  });

  it("gestisce file inesistente (codice 1), errori di codice (codice 1) e opzioni sconosciute (codice 2) senza ANSI con NO_COLOR", async () => {
    const leggiFile = async (p: string) => {
      if (p === "errato.calvino") return 'costante x: numero = "ciao"';
      throw new Error("ENOENT");
    };

    const out1 = creaBufferScrivibile();
    const err1 = creaBufferScrivibile();
    expect(
      await eseguiCli(["mancante.calvino"], {
        output: out1.stream,
        errorOutput: err1.stream,
        env: { NO_COLOR: "1" },
        isTTY: true,
        leggiFile,
      }),
    ).toBe(1);
    expect(err1.testo()).toContain("Impossibile leggere il file 'mancante.calvino'");
    expect(err1.testo()).not.toMatch(/\x1b\[/);

    const out2 = creaBufferScrivibile();
    const err2 = creaBufferScrivibile();
    expect(
      await eseguiCli(["errato.calvino"], {
        output: out2.stream,
        errorOutput: err2.stream,
        env: { NO_COLOR: "1" },
        isTTY: true,
        leggiFile,
      }),
    ).toBe(1);
    expect(err2.testo()).toContain("✖ Errore di tipo in errato.calvino (riga 1, colonna 22)");
    expect(err2.testo()).toContain("Cosa è successo:");
    expect(err2.testo()).toContain("Suggerimento:");
    expect(err2.testo()).not.toMatch(/\x1b\[/);

    const out3 = creaBufferScrivibile();
    const err3 = creaBufferScrivibile();
    expect(
      await eseguiCli(["--ignota"], {
        output: out3.stream,
        errorOutput: err3.stream,
        colori: false,
      }),
    ).toBe(2);
    expect(err3.testo()).toContain("Opzione sconosciuta");
    expect(err3.testo()).toContain("calvino --aiuto");
  });

  it("esegue un file grafico valido da CLI con avviso italiano e segnala errori grafici con la stessa diagnostica", async () => {
    const fileVirtuali: Record<string, string> = {
      "disegno.calvino":
        'Grafica.creaTela(300, 200)\nGrafica.sfondo("blu")\nGrafica.cerchio(150, 100, 60)\nstampa("Disegno pronto")\n',
      "disegno_errato.calvino": 'Grafica.creaTela(300, 200)\nGrafica.sfondo("rossso")\n',
    };
    const leggiFile = async (p: string) => {
      if (p in fileVirtuali) return fileVirtuali[p];
      throw new Error("ENOENT");
    };

    const outOk = creaBufferScrivibile();
    const errOk = creaBufferScrivibile();
    expect(
      await eseguiCli(["disegno.calvino"], {
        output: outOk.stream,
        errorOutput: errOk.stream,
        colori: false,
        leggiFile,
      }),
    ).toBe(0);
    expect(outOk.testo()).toContain("Disegno pronto");
    expect(outOk.testo()).toContain(
      "Nota: questo programma usa la libreria Grafica. Apri la console web di Calvino per visualizzare la tela.",
    );
    expect(errOk.testo()).toBe("");

    const outErr = creaBufferScrivibile();
    const errErr = creaBufferScrivibile();
    expect(
      await eseguiCli(["disegno_errato.calvino"], {
        output: outErr.stream,
        errorOutput: errErr.stream,
        colori: false,
        leggiFile,
      }),
    ).toBe(1);
    expect(errErr.testo()).toContain("Forse intendevi 'rosso'?");
    expect(errErr.testo()).toContain("riga 2, colonna 1");
  });

  it("esegue una simulazione ad agenti deterministica da CLI con avviso italiano e stesse diagnostiche", async () => {
    const fileVirtuali: Record<string, string> = {
      "sim.calvino":
        'Agenti.semeCasuale(7)\nAgenti.creaMondo(10, 10)\nAgenti.crea(3)\nAgenti.eseguiPassi(4)\nstampa("Passo:", Agenti.passo(), "Agenti:", Agenti.conta())\n',
      "sim_err.calvino": "Agenti.crea(5)\n",
    };
    const leggiFile = async (p: string) => {
      if (p in fileVirtuali) return fileVirtuali[p];
      throw new Error("ENOENT");
    };

    const outOk = creaBufferScrivibile();
    const errOk = creaBufferScrivibile();
    expect(
      await eseguiCli(["sim.calvino"], {
        output: outOk.stream,
        errorOutput: errOk.stream,
        colori: false,
        leggiFile,
      }),
    ).toBe(0);
    expect(outOk.testo()).toContain("Passo: 4 Agenti: 3");
    expect(outOk.testo()).toContain(
      "Nota: questo programma usa la libreria Agenti. Apri la console web di Calvino per visualizzare la simulazione.",
    );
    expect(errOk.testo()).toBe("");

    const outErr = creaBufferScrivibile();
    const errErr = creaBufferScrivibile();
    expect(
      await eseguiCli(["sim_err.calvino"], {
        output: outErr.stream,
        errorOutput: errErr.stream,
        colori: false,
        leggiFile,
      }),
    ).toBe(1);
    expect(errErr.testo()).toContain("prima di aver creato un mondo");
    expect(errErr.testo()).toContain("Agenti.creaMondo");
  });
});
