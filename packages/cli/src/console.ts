import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import {
  creaDriverAgentiRegistratore,
  creaDriverGraficoRegistratore,
  creaSessione,
  eInputIncompleto,
  formattaValore,
  type OpzioniEsecuzione,
} from "@calvino/nucleo";
import { gestisciComandoSlash, type StatoConsole } from "./comandi.js";
import { creaTema, rilevaColoriAttivi } from "./tema.js";

export interface OpzioniConsole {
  readonly input?: NodeJS.ReadableStream;
  readonly output?: NodeJS.WritableStream;
  readonly errorOutput?: NodeJS.WritableStream;
  readonly colori?: boolean;
  readonly isTTY?: boolean;
  readonly env?: NodeJS.ProcessEnv;
  readonly leggiFile?: (percorso: string) => Promise<string>;
  readonly opzioniNucleo?: OpzioniEsecuzione;
}

export async function avviaConsole(opzioni: OpzioniConsole = {}): Promise<number> {
  const input = opzioni.input ?? process.stdin;
  const output = opzioni.output ?? process.stdout;
  const errorOutput = opzioni.errorOutput ?? process.stderr;
  const isTTY =
    opzioni.isTTY ??
    Boolean((output as NodeJS.WriteStream).isTTY && (input as NodeJS.ReadStream).isTTY);
  const coloriAttivi = opzioni.colori ?? rilevaColoriAttivi(isTTY, opzioni.env);
  const tema = creaTema(coloriAttivi);
  const leggiFile = opzioni.leggiFile ?? ((percorso: string) => readFile(percorso, "utf8"));

  const registratore = opzioni.opzioniNucleo?.driverGrafico
    ? null
    : creaDriverGraficoRegistratore();
  const driverGrafico = opzioni.opzioniNucleo?.driverGrafico ?? registratore!;
  const registratoreAgenti = opzioni.opzioniNucleo?.driverAgenti
    ? null
    : creaDriverAgentiRegistratore();
  const driverAgenti = opzioni.opzioniNucleo?.driverAgenti ?? registratoreAgenti!;
  const sessione = creaSessione({
    ...opzioni.opzioniNucleo,
    driverGrafico,
    driverAgenti,
  });
  let avvisoGraficaMostrato = false;
  let avvisoAgentiMostrato = false;
  const stato: StatoConsole = { fileCaricato: null };

  const scriviOut = (testo: string): void => {
    output.write(testo);
  };
  const scriviErr = (testo: string): void => {
    errorOutput.write(testo);
  };
  const pulisciSchermo = (): void => {
    if (isTTY) {
      output.write("\x1b[2J\x1b[H");
    }
  };

  scriviOut(`${tema.intestazione()}\n\n`);

  const rl = createInterface({
    input,
    output,
    terminal: isTTY,
    historySize: 200,
    prompt: tema.promptPrincipale(),
  });

  let buffer = "";
  let chiusoConEsci = false;
  let codaRighe: Promise<void> = Promise.resolve();

  const aggiornaPrompt = (): void => {
    rl.setPrompt(buffer.length > 0 ? tema.promptContinuazione() : tema.promptPrincipale());
    rl.prompt();
  };

  rl.on("SIGINT", () => {
    if (buffer.length > 0) {
      buffer = "";
      scriviOut(`\n${tema.sistema("Input multiriga annullato.")}\n`);
    } else {
      scriviOut(`\n${tema.sistema("Riga annullata. Digita /esci o premi Ctrl+D per uscire.")}\n`);
    }
    aggiornaPrompt();
  });

  const verificaAvvisiVisivi = (): void => {
    if (!avvisoGraficaMostrato && registratore?.haCreatoTela()) {
      avvisoGraficaMostrato = true;
      scriviOut(
        `${tema.sistema("Nota: questo programma usa la libreria Grafica. Apri la console web di Calvino per visualizzare la tela.")}\n`,
      );
    }
    if (!avvisoAgentiMostrato && registratoreAgenti?.haCreatoMondo()) {
      avvisoAgentiMostrato = true;
      scriviOut(
        `${tema.sistema("Nota: questo programma usa la libreria Agenti. Apri la console web di Calvino per visualizzare la simulazione.")}\n`,
      );
    }
  };

  const elaboraRiga = async (riga: string): Promise<void> => {
    if (chiusoConEsci) return;

    // Gestione comandi `/` sulla prima riga di un nuovo input
    if (buffer.length === 0 && riga.trimStart().startsWith("/")) {
      const esito = await gestisciComandoSlash(riga, {
        sessione,
        stato,
        tema,
        leggiFile,
        scriviOut,
        scriviErr,
        pulisciSchermo,
        verificaAvvisiVisivi,
      });
      if (esito.esci) {
        chiusoConEsci = true;
        rl.close();
        return;
      }
      aggiornaPrompt();
      return;
    }

    buffer = buffer.length === 0 ? riga : `${buffer}\n${riga}`;

    if (buffer.trim().length === 0) {
      buffer = "";
      aggiornaPrompt();
      return;
    }

    if (eInputIncompleto(buffer)) {
      aggiornaPrompt();
      return;
    }

    const sorgente = buffer;
    buffer = "";

    const risultato = sessione.valuta(sorgente, {
      origine: "console",
      suStampa: (r) => scriviOut(`${r}\n`),
    });

    if (!risultato.successo) {
      for (const err of risultato.errori) {
        scriviErr(`${tema.diagnostica(err)}\n`);
      }
    } else {
      if (risultato.haValore && risultato.valore) {
        scriviOut(`${tema.valoreRisultato(formattaValore(risultato.valore, "console"))}\n`);
      }
      verificaAvvisiVisivi();
    }

    aggiornaPrompt();
  };

  return await new Promise<number>((resolve) => {
    rl.on("line", (riga) => {
      codaRighe = codaRighe.then(() => elaboraRiga(riga));
    });

    rl.on("close", () => {
      codaRighe
        .then(() => {
          if (!chiusoConEsci) {
            scriviOut(`\n${tema.sistema("A presto!")}\n`);
          }
          resolve(0);
        })
        .catch(() => {
          resolve(1);
        });
    });

    aggiornaPrompt();
  });
}
