import {
  formattaValore,
  suggerisciSimile,
  verifica,
  type SessioneCalvino,
} from "@calvino/nucleo";
import type { TemaCli } from "./tema.js";

export interface FileCaricato {
  readonly percorso: string;
  readonly sorgente: string;
  readonly numeroRighe: number;
}

export interface StatoConsole {
  fileCaricato: FileCaricato | null;
}

export interface DipendenzeComandi {
  readonly sessione: SessioneCalvino;
  readonly stato: StatoConsole;
  readonly tema: TemaCli;
  readonly leggiFile: (percorso: string) => Promise<string>;
  readonly scriviOut: (testo: string) => void;
  readonly scriviErr: (testo: string) => void;
  readonly pulisciSchermo: () => void;
}

export interface EsitoComando {
  readonly esci: boolean;
}

export const COMANDI_NOTI: readonly string[] = [
  "/aiuto",
  "/carica",
  "/esegui",
  "/pulisci",
  "/azzera",
  "/esci",
];

function testoAiuto(): string {
  return [
    "Comandi disponibili nella console Calvino:",
    "  /aiuto              Mostra questo elenco di comandi",
    "  /carica <percorso>  Verifica e imposta un file .calvino come file attivo",
    "  /esegui [percorso]  Rilegge da disco ed esegue il file (azzerando lo stato precedente)",
    "  /pulisci            Pulisce lo schermo mantenendo variabili e funzioni attive",
    "  /azzera             Azzera completamente la sessione e il file caricato",
    "  /esci               Chiude la console in modo ordinato",
    "",
    "Esempi rapidi:",
    "  costante saluto = \"Ciao!\"",
    "  stampa(saluto)",
    "  2 + 2",
  ].join("\n");
}

function contaRighe(sorgente: string): number {
  if (sorgente.length === 0) return 0;
  return sorgente.split(/\r?\n/).length;
}

function formattaErroreLetturaFile(percorso: string): string {
  return [
    `✖ Impossibile leggere il file '${percorso}'.`,
    "  Cosa è successo: Il file non esiste o non è leggibile nel percorso indicato.",
    "  Suggerimento: Controlla il nome del file e la cartella corrente, poi riprova.",
  ].join("\n");
}

export async function gestisciComandoSlash(
  riga: string,
  dip: DipendenzeComandi,
): Promise<EsitoComando> {
  const pulita = riga.trim();
  const primoSpazio = pulita.search(/\s/);
  const comando = primoSpazio === -1 ? pulita : pulita.slice(0, primoSpazio);
  const argomento = primoSpazio === -1 ? "" : pulita.slice(primoSpazio + 1).trim();

  switch (comando) {
    case "/aiuto":
      dip.scriviOut(`${testoAiuto()}\n`);
      return { esci: false };

    case "/esci":
      dip.scriviOut(`${dip.tema.sistema("A presto!")}\n`);
      return { esci: true };

    case "/pulisci":
      dip.pulisciSchermo();
      return { esci: false };

    case "/azzera":
      dip.sessione.azzera();
      dip.stato.fileCaricato = null;
      dip.scriviOut(
        `${dip.tema.successo("Sessione azzerata: variabili, funzioni e file attivo sono stati rimossi.")}\n`,
      );
      return { esci: false };

    case "/carica": {
      if (argomento.length === 0) {
        dip.scriviErr(
          `${dip.tema.erroreTesto("Specifica il percorso del file da caricare.")}\n  Suggerimento: Usa /carica esempio.calvino\n`,
        );
        return { esci: false };
      }

      let sorgente: string;
      try {
        sorgente = await dip.leggiFile(argomento);
      } catch {
        dip.scriviErr(`${dip.tema.erroreTesto(formattaErroreLetturaFile(argomento))}\n`);
        return { esci: false };
      }

      // Usa la funzione isolata verifica(...) così da non confliggere con lo stato corrente
      const controllo = verifica(sorgente, argomento);
      if (!controllo.valido) {
        for (const err of controllo.errori) {
          dip.scriviErr(`${dip.tema.diagnostica(err)}\n`);
        }
        return { esci: false };
      }

      const numeroRighe = contaRighe(sorgente);
      dip.stato.fileCaricato = { percorso: argomento, sorgente, numeroRighe };
      const etichettaRighe = numeroRighe === 1 ? "1 riga" : `${numeroRighe} righe`;
      dip.scriviOut(
        `${dip.tema.successo(`File caricato: ${argomento} (${etichettaRighe}). Digita /esegui per eseguirlo.`)}\n`,
      );
      return { esci: false };
    }

    case "/esegui": {
      const percorsoTarget =
        argomento.length > 0 ? argomento : dip.stato.fileCaricato?.percorso;

      if (!percorsoTarget) {
        dip.scriviErr(
          `${dip.tema.erroreTesto("Nessun file caricato da eseguire.")}\n  Suggerimento: Usa /carica <file.calvino> oppure /esegui <file.calvino>.\n`,
        );
        return { esci: false };
      }

      let sorgente: string;
      try {
        sorgente = await dip.leggiFile(percorsoTarget);
      } catch {
        dip.scriviErr(`${dip.tema.erroreTesto(formattaErroreLetturaFile(percorsoTarget))}\n`);
        return { esci: false };
      }

      const risultato = dip.sessione.eseguiFile(sorgente, {
        origine: percorsoTarget,
        suStampa: (r) => dip.scriviOut(`${r}\n`),
      });

      if (!risultato.successo) {
        for (const err of risultato.errori) {
          dip.scriviErr(`${dip.tema.diagnostica(err)}\n`);
        }
        return { esci: false };
      }

      // Aggiorna il file attivo solo dopo esecuzione riuscita
      dip.stato.fileCaricato = {
        percorso: percorsoTarget,
        sorgente,
        numeroRighe: contaRighe(sorgente),
      };

      if (risultato.haValore && risultato.valore) {
        dip.scriviOut(
          `${dip.tema.valoreRisultato(formattaValore(risultato.valore, "console"))}\n`,
        );
      }
      return { esci: false };
    }

    default: {
      const simile = suggerisciSimile(comando, COMANDI_NOTI);
      const parteSimile = simile ? ` Forse intendevi '${simile}'?` : "";
      dip.scriviErr(
        `${dip.tema.erroreTesto(`Comando '${comando}' non riconosciuto.`)}${parteSimile} Digita /aiuto per l'elenco completo.\n`,
      );
      return { esci: false };
    }
  }
}
