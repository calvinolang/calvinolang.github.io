import { PassThrough, Writable } from "node:stream";
import { describe, expect, it } from "vitest";
import { eseguiCli } from "../src/cli.js";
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

  it("calcola TTY e colori della console da input/output e rispetta env.NO_COLOR anche con stderr TTY (T056)", async () => {
    // Caso 1: stdout ridiretto (non TTY), stderr TTY -> nessun codice ANSI su stdout
    const ioRidiretto = creaStreamTest();
    Object.assign(ioRidiretto.input, { isTTY: true });
    Object.assign(ioRidiretto.output, { isTTY: false });
    Object.assign(ioRidiretto.errorOutput, { isTTY: true });

    const p1 = eseguiCli([], {
      input: ioRidiretto.input,
      output: ioRidiretto.output,
      errorOutput: ioRidiretto.errorOutput,
      env: {},
    });
    ioRidiretto.input.write("2 + 2\n/esci\n");
    ioRidiretto.input.end();
    expect(await p1).toBe(0);
    expect(ioRidiretto.out()).toContain("↳ 4");
    expect(ioRidiretto.out()).not.toMatch(/\x1b\[/);

    // Caso 2: input e output TTY ma NO_COLOR impostato in env -> nessun codice ANSI
    const ioNoColor = creaStreamTest();
    Object.assign(ioNoColor.input, { isTTY: true });
    Object.assign(ioNoColor.output, { isTTY: true });
    Object.assign(ioNoColor.errorOutput, { isTTY: true });

    const p2 = eseguiCli([], {
      input: ioNoColor.input,
      output: ioNoColor.output,
      errorOutput: ioNoColor.errorOutput,
      env: { NO_COLOR: "1" },
    });
    ioNoColor.input.write("3 + 4\n/esci\n");
    ioNoColor.input.end();
    expect(await p2).toBe(0);
    expect(ioNoColor.out()).toContain("↳ 7");
    expect(ioNoColor.out()).not.toMatch(/\x1b\[/);

    // Caso 3: input e output TTY senza NO_COLOR -> colori attivi
    const ioColori = creaStreamTest();
    Object.assign(ioColori.input, { isTTY: true });
    Object.assign(ioColori.output, { isTTY: true });
    Object.assign(ioColori.errorOutput, { isTTY: true });

    const p3 = eseguiCli([], {
      input: ioColori.input,
      output: ioColori.output,
      errorOutput: ioColori.errorOutput,
      env: {},
    });
    ioColori.input.write("/esci\n");
    ioColori.input.end();
    expect(await p3).toBe(0);
    expect(ioColori.out()).toMatch(/\x1b\[/);
  });

  it("gestisce Ctrl+C su riga singola e blocco multiriga senza uscire dalla console (T057)", async () => {
    const io = creaStreamTest();
    const promessa = avviaConsole({
      input: io.input,
      output: io.output,
      errorOutput: io.errorOutput,
      colori: false,
      isTTY: true,
    });

    // Ctrl+C su riga singola
    io.input.write("costante ignorata = 123");
    io.input.write("\x03");
    await new Promise((r) => setTimeout(r, 20));

    // Ctrl+C su blocco multiriga incompleto
    io.input.write("funzione incompleta(x: numero) {\n");
    await new Promise((r) => setTimeout(r, 20));
    io.input.write("\x03");
    await new Promise((r) => setTimeout(r, 20));

    // La console resta attiva e valuta normalmente le espressioni successive
    io.input.write("10 + 5\n");
    io.input.write("/esci\n");
    io.input.end();

    expect(await promessa).toBe(0);
    const out = io.out();
    expect(out).toContain("Riga annullata. Digita /esci o premi Ctrl+D per uscire.");
    expect(out).toContain("Input multiriga annullato.");
    expect(out).toContain("↳ 15");
    expect(io.err()).toBe("");
  });

  it("preserva stato e file attivo su /carica non valido e fa rollback su /esegui errato, supportando /esegui <percorso> (T057)", async () => {
    const io = creaStreamTest();
    const files: Record<string, string> = {
      "valido.calvino": 'costante origine = "valido"\nstampa("eseguito: valido")',
      "secondo.calvino": 'costante origine = "secondo"\nstampa("eseguito: secondo")',
      "sintassi_errata.calvino": 'costante x: numero = "non numero"',
      "runtime_errato.calvino": 'costante x = 10 / 0\nstampa(x)',
    };

    const leggiFile = async (percorso: string) => {
      if (percorso in files) {
        return files[percorso];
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

    // Stato iniziale nella sessione e file valido caricato
    io.input.write("costante mantenuta = 77\n");
    io.input.write("/carica valido.calvino\n");

    // /carica senza argomento, file mancante e file con errore di tipo non alterano sessione né file attivo
    io.input.write("/carica\n");
    io.input.write("/carica inesistente.calvino\n");
    io.input.write("/carica sintassi_errata.calvino\n");
    io.input.write("mantenuta\n");

    // /esegui senza argomento esegue ancora valido.calvino (file attivo preservato)
    io.input.write("/esegui\n");
    io.input.write("origine\n");

    // /esegui con percorso esplicito aggiorna sessione e file attivo
    io.input.write("/esegui secondo.calvino\n");
    io.input.write("origine\n");

    // /esegui su file con errore runtime fa rollback preservando sessione e file attivo precedenti
    io.input.write("/esegui runtime_errato.calvino\n");
    io.input.write("origine\n");

    // Un successivo /esegui senza argomento esegue ancora secondo.calvino
    io.input.write("/esegui\n");
    io.input.write("/esci\n");
    io.input.end();

    expect(await promessa).toBe(0);

    const out = io.out();
    const err = io.err();
    expect(out).toContain("File caricato: valido.calvino (2 righe)");
    expect(out).toContain("eseguito: valido");
    expect(out).toContain("↳ 77");
    expect(out).toContain('↳ "valido"');
    expect(out).toContain('↳ "secondo"');
    // "eseguito: secondo" stampato due volte: prima con /esegui secondo.calvino, poi con /esegui dopo il rollback
    expect(out.match(/eseguito: secondo/g)?.length).toBe(2);

    expect(err).toContain("Specifica il percorso del file da caricare.");
    expect(err).toContain("Impossibile leggere il file 'inesistente.calvino'.");
    expect(err).toContain("Errore di tipo in sintassi_errata.calvino");
    expect(err).toContain("Errore di esecuzione in runtime_errato.calvino");
  });

  it("supporta /esempi, /esempi <categoria>, /esempio <id>, /esegui da catalogo, avvisi visivi ed errori preservando la sessione (Tappa 5)", async () => {
    const io = creaStreamTest();
    const promessa = avviaConsole({
      input: io.input,
      output: io.output,
      errorOutput: io.errorOutput,
      colori: false,
      isTTY: false,
    });

    io.input.write("costante salvata = 99\n");
    io.input.write("/esempi\n");
    io.input.write("/esempi COSMICOMICHE\n");
    io.input.write("/esempi astronomia\n");
    io.input.write("/esempio\n");
    io.input.write("/esempio spirlae\n");
    // Gli errori sui comandi esempi NON hanno alterato la sessione
    io.input.write("salvata\n");

    // Esecuzione esempio testuale + riesecuzione con /esegui
    io.input.write("/esempio fibonacci\n");
    io.input.write("/esegui\n");

    // Esempi grafico e ad agenti emettono anche l'avviso italiano per la console web
    io.input.write("/esempio spirale_logaritmica\n");
    io.input.write("/esempio tutto_in_un_punto\n");
    io.input.write("/esci\n");
    io.input.end();

    expect(await promessa).toBe(0);
    const out = io.out();
    const err = io.err();

    expect(out).toContain("Catalogo degli esempi Calvino:");
    expect(out).toContain("Esempi Calvino — Cosmicomiche:");
    expect(out).toContain("↳ 99");
    expect(out).toContain("Sequenza di Fibonacci e sezione aurea");
    expect(out.match(/Rapporto aureo stimato \(F14 \/ F13\): 1\.618/g)?.length).toBe(2);
    expect(out).toContain("Riferimento: «La spirale»");
    expect(out).toContain("Nota: questo programma usa la libreria Grafica.");
    expect(out).toContain("Nota: questo programma usa la libreria Agenti.");

    expect(err).toContain("Categoria 'astronomia' non riconosciuta.");
    expect(err).toContain("matematica, informatica, fisica, biologia, cosmicomiche");
    expect(err).toContain("Specifica il nome dell'esempio da avviare.");
    expect(err).toContain("Forse intendevi 'spirale_logaritmica'?");
  });
});
