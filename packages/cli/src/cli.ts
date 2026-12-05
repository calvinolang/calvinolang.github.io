import { readFile } from "node:fs/promises";
import {
  VERSIONE_CALVINO,
  creaDriverAgentiRegistratore,
  creaDriverGraficoRegistratore,
  esegui,
  type OpzioniEsecuzione,
} from "@calvino/nucleo";
import { avviaConsole } from "./console.js";
import { creaTema, rilevaColoriAttivi } from "./tema.js";

export interface InterfacciaIOCli {
  readonly input?: NodeJS.ReadableStream;
  readonly output?: NodeJS.WritableStream;
  readonly errorOutput?: NodeJS.WritableStream;
  readonly colori?: boolean;
  readonly isTTY?: boolean;
  readonly env?: NodeJS.ProcessEnv;
  readonly leggiFile?: (percorso: string) => Promise<string>;
  readonly opzioniNucleo?: OpzioniEsecuzione;
}

function testoGuidaCli(): string {
  return [
    `Calvino ${VERSIONE_CALVINO} — Linguaggio di programmazione educativo in italiano`,
    "",
    "Uso:",
    "  calvino                     Avvia la console interattiva",
    "  calvino <file.calvino>      Esegue un programma Calvino",
    "  calvino --aiuto, -h         Mostra questa guida rapida",
    "  calvino --versione, -v      Mostra la versione di Calvino",
    "",
    "Esempi:",
    "  calvino saluto.calvino",
    "  calvino",
  ].join("\n");
}

export async function eseguiCli(
  argv: readonly string[],
  io: InterfacciaIOCli = {},
): Promise<number> {
  const output = io.output ?? process.stdout;
  const errorOutput = io.errorOutput ?? process.stderr;
  const isTTY = io.isTTY ?? Boolean((errorOutput as NodeJS.WriteStream).isTTY);
  const coloriAttivi = io.colori ?? rilevaColoriAttivi(isTTY, io.env);
  const tema = creaTema(coloriAttivi);
  const leggiFile = io.leggiFile ?? ((percorso: string) => readFile(percorso, "utf8"));

  if (argv.length === 0) {
    return await avviaConsole({
      input: io.input,
      output,
      errorOutput,
      colori: io.colori,
      isTTY: io.isTTY,
      env: io.env,
      leggiFile,
      opzioniNucleo: io.opzioniNucleo,
    });
  }

  if (argv.length === 1 && (argv[0] === "--aiuto" || argv[0] === "-h")) {
    output.write(`${testoGuidaCli()}\n`);
    return 0;
  }

  if (argv.length === 1 && (argv[0] === "--versione" || argv[0] === "-v")) {
    output.write(`Calvino ${VERSIONE_CALVINO}\n`);
    return 0;
  }

  if (argv[0].startsWith("-")) {
    errorOutput.write(
      `${tema.erroreTesto(`✖ Opzione sconosciuta: '${argv[0]}'.`)}\n  Suggerimento: Usa 'calvino --aiuto' per vedere le opzioni disponibili.\n`,
    );
    return 2;
  }

  if (argv.length > 1) {
    errorOutput.write(
      `${tema.erroreTesto("✖ Troppi argomenti passati al comando 'calvino'.")}\n  Suggerimento: Specifica un solo file da eseguire (es. calvino programma.calvino) oppure usa 'calvino --aiuto'.\n`,
    );
    return 2;
  }

  const percorso = argv[0];
  let sorgente: string;
  try {
    sorgente = await leggiFile(percorso);
  } catch {
    errorOutput.write(
      `${tema.erroreTesto(`✖ Impossibile leggere il file '${percorso}'.`)}\n  Cosa è successo: Il file non esiste o non è leggibile nel percorso indicato.\n  Suggerimento: Controlla il nome del file e la cartella corrente, poi riprova.\n`,
    );
    return 1;
  }

  const registratore = io.opzioniNucleo?.driverGrafico
    ? null
    : creaDriverGraficoRegistratore();
  const driverGrafico = io.opzioniNucleo?.driverGrafico ?? registratore!;
  const registratoreAgenti = io.opzioniNucleo?.driverAgenti
    ? null
    : creaDriverAgentiRegistratore();
  const driverAgenti = io.opzioniNucleo?.driverAgenti ?? registratoreAgenti!;

  const risultato = esegui(sorgente, {
    ...io.opzioniNucleo,
    driverGrafico,
    driverAgenti,
    origine: percorso,
    suStampa: (riga) => output.write(`${riga}\n`),
  });

  if (!risultato.successo) {
    for (const err of risultato.errori) {
      errorOutput.write(`${tema.diagnostica(err)}\n`);
    }
    return 1;
  }

  if (registratore?.haCreatoTela()) {
    output.write(
      `${tema.sistema("Nota: questo programma usa la libreria Grafica. Apri la console web di Calvino per visualizzare la tela.")}\n`,
    );
  }
  if (registratoreAgenti?.haCreatoMondo()) {
    output.write(
      `${tema.sistema("Nota: questo programma usa la libreria Agenti. Apri la console web di Calvino per visualizzare la simulazione.")}\n`,
    );
  }

  return 0;
}
