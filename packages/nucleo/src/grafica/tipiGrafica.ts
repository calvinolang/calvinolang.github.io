import type { IntervalloSorgente } from "../diagnostica/tipi.js";
import type { ValoreFunzioneNativa, ValoreFunzioneUtente } from "../esecutore/valori.js";

export const DIMENSIONE_MAX_TELA = 2000;
export const FPS_PREDEFINITO = 60;
export const FPS_MINIMO = 1;
export const FPS_MASSIMO = 120;

export interface ColoreCalvino {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

export type UnitaAngoli = "gradi" | "radianti";
export type AllineamentoOrizzontale = "sinistra" | "centro" | "destra";
export type AllineamentoVerticale = "alto" | "centro" | "basso";

export type ComandoGrafico =
  | { readonly tipo: "creaTela"; readonly larghezza: number; readonly altezza: number }
  | { readonly tipo: "sfondo"; readonly colore: ColoreCalvino }
  | { readonly tipo: "punto"; readonly x: number; readonly y: number }
  | {
      readonly tipo: "linea";
      readonly x1: number;
      readonly y1: number;
      readonly x2: number;
      readonly y2: number;
    }
  | {
      readonly tipo: "rettangolo";
      readonly x: number;
      readonly y: number;
      readonly larghezza: number;
      readonly altezza: number;
      readonly raggio?: number;
    }
  | {
      readonly tipo: "quadrato";
      readonly x: number;
      readonly y: number;
      readonly lato: number;
      readonly raggio?: number;
    }
  | { readonly tipo: "cerchio"; readonly x: number; readonly y: number; readonly diametro: number }
  | {
      readonly tipo: "ellisse";
      readonly x: number;
      readonly y: number;
      readonly larghezza: number;
      readonly altezza: number;
    }
  | {
      readonly tipo: "triangolo";
      readonly x1: number;
      readonly y1: number;
      readonly x2: number;
      readonly y2: number;
      readonly x3: number;
      readonly y3: number;
    }
  | {
      readonly tipo: "arco";
      readonly x: number;
      readonly y: number;
      readonly larghezza: number;
      readonly altezza: number;
      readonly inizio: number;
      readonly fine: number;
    }
  | { readonly tipo: "iniziaForma" }
  | { readonly tipo: "vertice"; readonly x: number; readonly y: number }
  | { readonly tipo: "terminaForma"; readonly chiudi: boolean }
  | { readonly tipo: "scriviTesto"; readonly contenuto: string; readonly x: number; readonly y: number }
  | { readonly tipo: "dimensioneTesto"; readonly dimensione: number }
  | {
      readonly tipo: "allineamentoTesto";
      readonly orizzontale: AllineamentoOrizzontale;
      readonly verticale: AllineamentoVerticale;
    }
  | { readonly tipo: "riempimento"; readonly colore: ColoreCalvino }
  | { readonly tipo: "nessunRiempimento" }
  | { readonly tipo: "contorno"; readonly colore: ColoreCalvino }
  | { readonly tipo: "nessunContorno" }
  | { readonly tipo: "spessoreContorno"; readonly spessore: number }
  | { readonly tipo: "trasla"; readonly dx: number; readonly dy: number }
  | { readonly tipo: "ruota"; readonly angolo: number }
  | { readonly tipo: "scala"; readonly fx: number; readonly fy: number }
  | { readonly tipo: "modalitaAngoli"; readonly unita: UnitaAngoli }
  | { readonly tipo: "salvaStile" }
  | { readonly tipo: "ripristinaStile" };

export interface StatoInterazioneGrafica {
  mouseX: number;
  mouseY: number;
  mousePremuto: boolean;
  tastoPremuto: boolean;
  tasto: string;
}

export type EventoGrafico =
  | { readonly tipo: "clickMouse"; readonly x: number; readonly y: number }
  | { readonly tipo: "pressioneMouse"; readonly x: number; readonly y: number }
  | { readonly tipo: "rilascioMouse"; readonly x: number; readonly y: number }
  | { readonly tipo: "movimentoMouse"; readonly x: number; readonly y: number }
  | { readonly tipo: "tastoPremuto"; readonly tasto: string }
  | { readonly tipo: "tastoRilasciato"; readonly tasto: string };

export type TipoEventoGrafico = EventoGrafico["tipo"];

export interface CallbackRegistrato {
  readonly fn: ValoreFunzioneUtente | ValoreFunzioneNativa;
  readonly sorgente: string;
  readonly intervallo: IntervalloSorgente;
}

export interface DriverGrafico {
  eseguiComando(comando: ComandoGrafico): void;
  impostaAnimazione(attiva: boolean, fotogrammiAlSecondo: number): void;
  impostaFotogrammiAlSecondo(fps: number): void;
  fermaCiclo(): void;
  riprendiCiclo(): void;
  ridisegna(): void;
  azzera(): void;
}

export interface DriverGraficoRegistratore extends DriverGrafico {
  readonly comandi: readonly ComandoGrafico[];
  haCreatoTela(): boolean;
  readonly animazioneAttiva: boolean;
  readonly fotogrammiAlSecondo: number;
  pulisciRegistrazione(): void;
}

export interface IstantaneaStatoGrafico {
  readonly telaCreata: boolean;
  readonly larghezza: number;
  readonly altezza: number;
  readonly haAnimazione: boolean;
  readonly animazioneAttiva: boolean;
  readonly fotogramma: number;
}

export interface StatoTelaNucleo {
  telaCreata: boolean;
  larghezza: number;
  altezza: number;
  fotogramma: number;
  fotogrammiAlSecondo: number;
  unitaAngoli: UnitaAngoli;
  profonditaStili: number;
  formaAperta: boolean;
  animazioneAttiva: boolean;
  fnAnima: CallbackRegistrato | null;
  gestoriEventi: Map<TipoEventoGrafico, CallbackRegistrato>;
  interazione: StatoInterazioneGrafica;
  driver: DriverGrafico | null;
  sorgenteCorrente: string;
}

export function creaStatoTelaNucleo(driver: DriverGrafico | null = null): StatoTelaNucleo {
  return {
    telaCreata: false,
    larghezza: 0,
    altezza: 0,
    fotogramma: 0,
    fotogrammiAlSecondo: FPS_PREDEFINITO,
    unitaAngoli: "gradi",
    profonditaStili: 0,
    formaAperta: false,
    animazioneAttiva: false,
    fnAnima: null,
    gestoriEventi: new Map(),
    interazione: {
      mouseX: 0,
      mouseY: 0,
      mousePremuto: false,
      tastoPremuto: false,
      tasto: "",
    },
    driver,
    sorgenteCorrente: "",
  };
}

export function azzeraStatoTelaNucleo(stato: StatoTelaNucleo): void {
  stato.telaCreata = false;
  stato.larghezza = 0;
  stato.altezza = 0;
  stato.fotogramma = 0;
  stato.fotogrammiAlSecondo = FPS_PREDEFINITO;
  stato.unitaAngoli = "gradi";
  stato.profonditaStili = 0;
  stato.formaAperta = false;
  stato.animazioneAttiva = false;
  stato.fnAnima = null;
  stato.gestoriEventi.clear();
  stato.interazione.mouseX = 0;
  stato.interazione.mouseY = 0;
  stato.interazione.mousePremuto = false;
  stato.interazione.tastoPremuto = false;
  stato.interazione.tasto = "";
  stato.driver?.azzera();
}
