import {
  VERSIONE_CALVINO,
  creaSessione,
  eInputIncompleto,
  formattaValore,
  type Diagnostica,
  type EventoGrafico,
  type SessioneCalvino,
} from "@calvino/nucleo";
import {
  caricaSorgenteVerificato,
  eseguiCaricaInterattivo,
  eseguiSalvaInterattivo,
  eseguiSorgenteFile,
  gestisciComandoSlash,
  type ContestoComandiWeb,
} from "./comandi.js";
import { creaCronologia } from "./cronologia.js";
import { contaRighe } from "./nomiFile.js";
import {
  aggiungiFrammentoValido,
  creaProgrammaSalvabileVuoto,
  haContenutoSalvabile,
} from "./programmaSalvabile.js";
import type {
  ControlloreConsoleWeb,
  FileAttivo,
  OpzioniControllore,
  ProgrammaSalvabile,
  RisultatoEsecuzioneFileAttivo,
  StatoConsoleWeb,
  StatoVitaSessione,
  VoceTrascrizione,
} from "./tipi.js";

function creaVoceIntestazione(): VoceTrascrizione {
  return {
    tipo: "intestazione",
    versione: VERSIONE_CALVINO,
    titolo: `Calvino ${VERSIONE_CALVINO}  ·  Console interattiva`,
    sottotitolo: "Digita codice Calvino, /aiuto, /salva, /carica o /esci",
  };
}

export function creaControlloreConsole(
  opzioni: OpzioniControllore,
): ControlloreConsoleWeb {
  let statoVita: StatoVitaSessione = "attiva";
  let bufferMultiriga = "";
  let fileAttivo: FileAttivo | null = null;
  let versioneCaricamentoFile = 0;
  let programmaSalvabile: ProgrammaSalvabile = creaProgrammaSalvabileVuoto();
  let trascrizione: VoceTrascrizione[] = [creaVoceIntestazione()];
  let istantaneaTrascrizione: readonly VoceTrascrizione[] = [...trascrizione];
  const cronologia = creaCronologia();

  const emetti = (voce: VoceTrascrizione): void => {
    trascrizione.push(voce);
    istantaneaTrascrizione = [...trascrizione];
  };

  let sessione: SessioneCalvino;

  const ottieniStato = (): StatoConsoleWeb => {
    const sg = sessione.statoGrafico();
    const sa = sessione.statoAgenti();
    return {
      statoVita,
      inContinuazione: bufferMultiriga.length > 0,
      fileAttivo,
      versioneCaricamentoFile,
      haProgrammaSalvabile: haContenutoSalvabile(programmaSalvabile, fileAttivo),
      pannelloTela: {
        visibile: sg.telaCreata,
        larghezza: sg.larghezza,
        altezza: sg.altezza,
        haAnimazione: sg.haAnimazione,
        inPausa: sg.haAnimazione && !sg.animazioneAttiva,
      },
      pannelloMondo: {
        visibile: sa.mondoCreato,
        larghezza: sa.larghezza,
        altezza: sa.altezza,
        passo: sa.passo,
        numeroAgenti: sa.numeroAgenti,
        haPassoAutomatico: sa.haPassoAutomatico,
        inPausa: sa.haPassoAutomatico && !sa.simulazioneAttiva,
      },
      trascrizione: istantaneaTrascrizione,
    };
  };

  const notifica = (): void => {
    opzioni.suCambioStato?.(ottieniStato());
  };

  const opzioniSessione = () => ({
    ...opzioni.opzioniNucleo,
    driverGrafico: opzioni.driverGrafico ?? opzioni.opzioniNucleo?.driverGrafico,
    driverAgenti: opzioni.driverAgenti ?? opzioni.opzioniNucleo?.driverAgenti,
    suStampa: (riga: string) => {
      emetti({ tipo: "stampa", testo: riga });
      notifica();
    },
    suErroreGrafico: (diagnostica: Diagnostica) => {
      emetti({ tipo: "diagnostica", diagnostica });
      notifica();
    },
    suErroreAgenti: (diagnostica: Diagnostica) => {
      emetti({ tipo: "diagnostica", diagnostica });
      notifica();
    },
  });

  sessione = creaSessione(opzioniSessione());

  const contestoComandi: ContestoComandiWeb = {
    get sessione() {
      return sessione;
    },
    adattatoreFile: opzioni.adattatoreFile,
    ottieniFileAttivo: () => fileAttivo,
    impostaFileAttivo: (file, nuovoCaricamento = false) => {
      fileAttivo = file;
      if (file !== null && nuovoCaricamento) {
        versioneCaricamentoFile += 1;
      }
    },
    ottieniProgrammaSalvabile: () => programmaSalvabile,
    impostaProgrammaSalvabile: (programma) => {
      programmaSalvabile = programma;
    },
    emetti,
    pulisciTrascrizione: () => {
      trascrizione = [];
      istantaneaTrascrizione = [];
    },
    terminaSessione: () => {
      sessione.chiudiTelaGrafica();
      sessione.chiudiMondoAgenti();
      statoVita = "terminata";
      bufferMultiriga = "";
    },
  };

  return {
    ottieniStato,

    async inviaTesto(testo: string): Promise<void> {
      if (statoVita !== "attiva") {
        return;
      }

      const normalizzato = testo.replace(/\r\n/g, "\n");
      const eraContinuazione = bufferMultiriga.length > 0;

      if (!eraContinuazione && normalizzato.trim().length === 0) {
        return;
      }

      cronologia.aggiungi(normalizzato);

      // Comandi `/` riconosciuti sulla prima riga di un nuovo input
      if (
        !eraContinuazione &&
        !normalizzato.includes("\n") &&
        normalizzato.trimStart().startsWith("/")
      ) {
        emetti({ tipo: "input", righe: [normalizzato], continuazione: false });
        notifica();
        await gestisciComandoSlash(normalizzato, contestoComandi);
        notifica();
        return;
      }

      const righeInviate = normalizzato.split("\n");
      emetti({
        tipo: "input",
        righe: righeInviate,
        continuazione: eraContinuazione,
      });

      bufferMultiriga = eraContinuazione
        ? `${bufferMultiriga}\n${normalizzato}`
        : normalizzato;

      if (bufferMultiriga.trim().length === 0) {
        bufferMultiriga = "";
        notifica();
        return;
      }

      if (eInputIncompleto(bufferMultiriga)) {
        notifica();
        return;
      }

      const sorgente = bufferMultiriga;
      bufferMultiriga = "";

      const risultato = sessione.valuta(sorgente, {
        origine: "console",
        suStampa: (riga) => emetti({ tipo: "stampa", testo: riga }),
      });

      if (!risultato.successo) {
        for (const err of risultato.errori) {
          emetti({ tipo: "diagnostica", diagnostica: err });
        }
        notifica();
        return;
      }

      programmaSalvabile = aggiungiFrammentoValido(programmaSalvabile, sorgente);

      if (risultato.haValore && risultato.valore) {
        emetti({
          tipo: "valore",
          testoFormattato: formattaValore(risultato.valore, "console"),
        });
      }

      notifica();
    },

    caricaFileDaOggetto(nome: string, contenuto: string): void {
      if (statoVita !== "attiva") {
        return;
      }
      caricaSorgenteVerificato(nome, contenuto, contestoComandi);
      notifica();
    },

    aggiornaSorgenteFileAttivo(sorgente: string): void {
      if (statoVita !== "attiva" || !fileAttivo) {
        return;
      }
      const normalizzato = sorgente.replace(/\r\n/g, "\n");
      const sorgenteOriginale =
        fileAttivo.sorgenteOriginale ?? fileAttivo.sorgente;
      fileAttivo = {
        nome: fileAttivo.nome,
        sorgente: normalizzato,
        numeroRighe: contaRighe(normalizzato),
        sorgenteOriginale,
        modificato: normalizzato !== sorgenteOriginale,
      };
      if (programmaSalvabile.baseFile !== null) {
        programmaSalvabile = {
          baseFile: normalizzato,
          frammentiSessione: programmaSalvabile.frammentiSessione,
        };
      }
      notifica();
    },

    ripristinaSorgenteFileAttivo(): void {
      if (statoVita !== "attiva" || !fileAttivo) {
        return;
      }
      const originale = fileAttivo.sorgenteOriginale ?? fileAttivo.sorgente;
      fileAttivo = {
        nome: fileAttivo.nome,
        sorgente: originale,
        numeroRighe: contaRighe(originale),
        sorgenteOriginale: originale,
        modificato: false,
      };
      if (programmaSalvabile.baseFile !== null) {
        programmaSalvabile = {
          baseFile: originale,
          frammentiSessione: programmaSalvabile.frammentiSessione,
        };
      }
      notifica();
    },

    eseguiFileAttivo(): RisultatoEsecuzioneFileAttivo {
      if (statoVita !== "attiva" || !fileAttivo) {
        return {
          successo: false,
          errori: [],
          stampe: 0,
          haPannelloVisivo: false,
        };
      }

      emetti({
        tipo: "sistema",
        testo: `Esecuzione di ${fileAttivo.nome}...`,
      });
      const esito = eseguiSorgenteFile(
        fileAttivo.nome,
        fileAttivo.sorgente,
        contestoComandi,
        false,
      );
      notifica();

      const sg = sessione.statoGrafico();
      const sa = sessione.statoAgenti();
      return {
        successo: esito.successo,
        errori: esito.errori,
        stampe: esito.stampe,
        haPannelloVisivo: sg.telaCreata || sa.mondoCreato,
      };
    },

    segnalaErrore(titolo: string, suggerimento?: string): void {
      if (statoVita !== "attiva") {
        return;
      }
      emetti({ tipo: "erroreTesto", titolo, suggerimento });
      notifica();
    },

    async avviaCaricamentoInterattivo(): Promise<void> {
      if (statoVita !== "attiva") {
        return;
      }
      await eseguiCaricaInterattivo("", contestoComandi);
      notifica();
    },

    async avviaSalvataggioInterattivo(nomeOpzionale = ""): Promise<void> {
      if (statoVita !== "attiva") {
        return;
      }
      await eseguiSalvaInterattivo(nomeOpzionale, contestoComandi);
      notifica();
    },

    annullaInputCorrente(): void {
      if (statoVita !== "attiva") {
        return;
      }
      cronologia.ripristinaPosizione();
      if (bufferMultiriga.length > 0) {
        bufferMultiriga = "";
        emetti({ tipo: "sistema", testo: "Input multiriga annullato." });
      } else {
        emetti({
          tipo: "sistema",
          testo: "Riga annullata. Digita /esci per terminare la sessione.",
        });
      }
      notifica();
    },

    pulisciTrascrizione(): void {
      if (statoVita !== "attiva") {
        return;
      }
      trascrizione = [];
      istantaneaTrascrizione = [];
      notifica();
    },

    riavviaSessione(): void {
      sessione.chiudiTelaGrafica();
      sessione.chiudiMondoAgenti();
      sessione = creaSessione(opzioniSessione());
      statoVita = "attiva";
      bufferMultiriga = "";
      fileAttivo = null;
      programmaSalvabile = creaProgrammaSalvabileVuoto();
      trascrizione = [creaVoceIntestazione()];
      istantaneaTrascrizione = [...trascrizione];
      cronologia.ripristinaPosizione();
      notifica();
    },

    cronologiaPrecedente(bozzaAttuale: string): string | null {
      return cronologia.precedente(bozzaAttuale);
    },

    cronologiaSuccessiva(): string | null {
      return cronologia.successiva();
    },

    eseguiFotogrammaGrafico(): void {
      if (statoVita !== "attiva") return;
      sessione.eseguiFotogramma();
    },

    notificaEventoGrafico(evento: EventoGrafico): void {
      if (statoVita !== "attiva") return;
      sessione.notificaEventoGrafico(evento);
    },

    fermaAnimazioneGrafica(): void {
      if (statoVita !== "attiva") return;
      sessione.fermaAnimazioneGrafica();
      notifica();
    },

    riprendiAnimazioneGrafica(): void {
      if (statoVita !== "attiva") return;
      sessione.riprendiAnimazioneGrafica();
      notifica();
    },

    chiudiTelaGrafica(): void {
      sessione.chiudiTelaGrafica();
      notifica();
    },

    eseguiPassoAgenti(): void {
      if (statoVita !== "attiva") return;
      if (!sessione.statoAgenti().simulazioneAttiva) return;
      sessione.eseguiPassoAgenti();
      notifica();
    },

    eseguiPassoSingoloAgenti(): void {
      if (statoVita !== "attiva") return;
      if (sessione.statoAgenti().simulazioneAttiva) {
        sessione.fermaSimulazioneAgenti();
      }
      sessione.eseguiPassoAgenti();
      notifica();
    },

    fermaSimulazioneAgenti(): void {
      if (statoVita !== "attiva") return;
      sessione.fermaSimulazioneAgenti();
      notifica();
    },

    riprendiSimulazioneAgenti(): void {
      if (statoVita !== "attiva") return;
      sessione.riprendiSimulazioneAgenti();
      notifica();
    },

    chiudiMondoAgenti(): void {
      sessione.chiudiMondoAgenti();
      notifica();
    },
  };
}
