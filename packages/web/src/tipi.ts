import type {
  Diagnostica,
  DriverAgenti,
  DriverGrafico,
  EsempioDidattico,
  EventoGrafico,
  IdCategoriaEsempio,
  OpzioniEsecuzione,
} from "@calvino/nucleo";

export type StatoVitaSessione = "attiva" | "terminata";

export interface StatoPannelloTela {
  readonly visibile: boolean;
  readonly larghezza: number;
  readonly altezza: number;
  readonly haAnimazione: boolean;
  readonly inPausa: boolean;
}

export interface StatoPannelloMondo {
  readonly visibile: boolean;
  readonly larghezza: number;
  readonly altezza: number;
  readonly passo: number;
  readonly numeroAgenti: number;
  readonly haPassoAutomatico: boolean;
  readonly inPausa: boolean;
}

export interface FileAttivo {
  readonly nome: string;
  readonly sorgente: string;
  readonly numeroRighe: number;
  readonly sorgenteOriginale?: string;
  readonly modificato?: boolean;
}

export interface RisultatoEsecuzioneFileAttivo {
  readonly successo: boolean;
  readonly errori: readonly Diagnostica[];
  readonly stampe: number;
  readonly haPannelloVisivo: boolean;
}

export interface ProgrammaSalvabile {
  readonly baseFile: string | null;
  readonly frammentiSessione: readonly string[];
}

export type VoceTrascrizione =
  | {
      readonly tipo: "intestazione";
      readonly versione: string;
      readonly titolo: string;
      readonly sottotitolo: string;
    }
  | {
      readonly tipo: "input";
      readonly righe: readonly string[];
      readonly continuazione?: boolean;
    }
  | {
      readonly tipo: "stampa";
      readonly testo: string;
    }
  | {
      readonly tipo: "valore";
      readonly testoFormattato: string;
    }
  | {
      readonly tipo: "aiuto";
      readonly testo: string;
    }
  | {
      readonly tipo: "sistema";
      readonly testo: string;
    }
  | {
      readonly tipo: "successo";
      readonly testo: string;
    }
  | {
      readonly tipo: "erroreTesto";
      readonly titolo: string;
      readonly dettaglio?: string;
      readonly suggerimento?: string;
    }
  | {
      readonly tipo: "diagnostica";
      readonly diagnostica: Diagnostica;
    }
  | {
      readonly tipo: "catalogoEsempi";
      readonly categoriaFiltro: IdCategoriaEsempio | null;
      readonly esempi: readonly EsempioDidattico[];
    };

export interface StatoConsoleWeb {
  readonly statoVita: StatoVitaSessione;
  readonly inContinuazione: boolean;
  readonly fileAttivo: FileAttivo | null;
  readonly versioneCaricamentoFile: number;
  readonly haProgrammaSalvabile: boolean;
  readonly pannelloTela: StatoPannelloTela;
  readonly pannelloMondo: StatoPannelloMondo;
  readonly trascrizione: readonly VoceTrascrizione[];
}

export type EsitoSelezioneFile =
  | { readonly stato: "selezionato"; readonly nome: string; readonly sorgente: string }
  | { readonly stato: "annullato" }
  | { readonly stato: "errore"; readonly messaggio: string; readonly suggerimento: string };

export interface AdattatoreFile {
  selezionaFile(): Promise<EsitoSelezioneFile>;
  salvaFile(nomeFile: string, contenuto: string): Promise<void>;
}

export interface OpzioniControllore {
  readonly adattatoreFile: AdattatoreFile;
  readonly opzioniNucleo?: OpzioniEsecuzione;
  readonly driverGrafico?: DriverGrafico;
  readonly driverAgenti?: DriverAgenti;
  readonly suCambioStato?: (stato: StatoConsoleWeb) => void;
}

export interface ControlloreConsoleWeb {
  ottieniStato(): StatoConsoleWeb;
  inviaTesto(testo: string): Promise<void>;
  caricaFileDaOggetto(nome: string, contenuto: string): void;
  aggiornaSorgenteFileAttivo(sorgente: string): void;
  ripristinaSorgenteFileAttivo(): void;
  eseguiFileAttivo(): RisultatoEsecuzioneFileAttivo;
  segnalaErrore(titolo: string, suggerimento?: string): void;
  avviaCaricamentoInterattivo(): Promise<void>;
  avviaSalvataggioInterattivo(nomeOpzionale?: string): Promise<void>;
  annullaInputCorrente(): void;
  pulisciTrascrizione(): void;
  riavviaSessione(): void;
  cronologiaPrecedente(bozzaAttuale: string): string | null;
  cronologiaSuccessiva(): string | null;
  eseguiFotogrammaGrafico(): void;
  notificaEventoGrafico(evento: EventoGrafico): void;
  fermaAnimazioneGrafica(): void;
  riprendiAnimazioneGrafica(): void;
  chiudiTelaGrafica(): void;
  eseguiPassoAgenti(): void;
  eseguiPassoSingoloAgenti(): void;
  fermaSimulazioneAgenti(): void;
  riprendiSimulazioneAgenti(): void;
  chiudiMondoAgenti(): void;
}

export interface OpzioniMontaggio {
  readonly adattatoreFile?: AdattatoreFile;
  readonly opzioniNucleo?: OpzioniEsecuzione;
  readonly driverGrafico?: DriverGrafico;
  readonly driverAgenti?: DriverAgenti;
  readonly suSalvaImmagine?: () => void;
  readonly suSalvaImmagineMondo?: () => void;
  readonly focusAutomatico?: boolean;
}

export interface IstanzaConsoleWeb {
  readonly controllore: ControlloreConsoleWeb;
  distruggi(): void;
}
