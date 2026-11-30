import type { IntervalloSorgente } from "../diagnostica/tipi.js";

export interface Programma {
  readonly tipoNodo: "Programma";
  readonly origine: string;
  readonly istruzioni: readonly NodoIstruzione[];
  readonly intervallo: IntervalloSorgente;
}

export interface Parametro {
  readonly nome: string;
  readonly tipoAnnotato?: NodoTipo;
  readonly intervallo: IntervalloSorgente;
}

// --- Dichiarazioni e Istruzioni ---

export interface DichiarazioneVariabile {
  readonly tipoNodo: "DichiarazioneVariabile";
  readonly mutabile: boolean;
  readonly nome: string;
  readonly tipoAnnotato?: NodoTipo;
  readonly inizializzatore?: NodoEspressione;
  readonly intervallo: IntervalloSorgente;
}

export interface DichiarazioneFunzione {
  readonly tipoNodo: "DichiarazioneFunzione";
  readonly nome: string;
  readonly parametri: readonly Parametro[];
  readonly tipoRitorno?: NodoTipo;
  readonly corpo: Blocco;
  readonly intervallo: IntervalloSorgente;
}

export interface DichiarazioneTipo {
  readonly tipoNodo: "DichiarazioneTipo";
  readonly nome: string;
  readonly definizione: NodoTipo;
  readonly intervallo: IntervalloSorgente;
}

export interface Blocco {
  readonly tipoNodo: "Blocco";
  readonly istruzioni: readonly NodoIstruzione[];
  readonly intervallo: IntervalloSorgente;
}

export interface IstruzioneEspressione {
  readonly tipoNodo: "IstruzioneEspressione";
  readonly espressione: NodoEspressione;
  readonly intervallo: IntervalloSorgente;
}

export interface IstruzioneSe {
  readonly tipoNodo: "IstruzioneSe";
  readonly condizione: NodoEspressione;
  readonly ramoVero: Blocco;
  readonly ramoFalso?: Blocco | IstruzioneSe;
  readonly intervallo: IntervalloSorgente;
}

export interface CasoScegli {
  readonly valore: NodoEspressione;
  readonly istruzioni: readonly NodoIstruzione[];
  readonly intervallo: IntervalloSorgente;
}

export interface IstruzioneScegli {
  readonly tipoNodo: "IstruzioneScegli";
  readonly discriminante: NodoEspressione;
  readonly casi: readonly CasoScegli[];
  readonly predefinito?: readonly NodoIstruzione[];
  readonly intervallo: IntervalloSorgente;
}

export interface IstruzioneMentre {
  readonly tipoNodo: "IstruzioneMentre";
  readonly condizione: NodoEspressione;
  readonly corpo: Blocco;
  readonly intervallo: IntervalloSorgente;
}

export interface IstruzionePerClassico {
  readonly tipoNodo: "IstruzionePerClassico";
  readonly inizializzazione?: DichiarazioneVariabile | NodoEspressione;
  readonly condizione?: NodoEspressione;
  readonly aggiornamento?: NodoEspressione;
  readonly corpo: Blocco;
  readonly intervallo: IntervalloSorgente;
}

export interface IstruzionePerIterazione {
  readonly tipoNodo: "IstruzionePerIterazione";
  readonly modalita: "di" | "in";
  readonly mutabile: boolean;
  readonly nomeVariabile: string;
  readonly collezione: NodoEspressione;
  readonly corpo: Blocco;
  readonly intervallo: IntervalloSorgente;
}

export interface IstruzioneRitorna {
  readonly tipoNodo: "IstruzioneRitorna";
  readonly valore?: NodoEspressione;
  readonly intervallo: IntervalloSorgente;
}

export interface IstruzioneInterrompi {
  readonly tipoNodo: "IstruzioneInterrompi";
  readonly intervallo: IntervalloSorgente;
}

export interface IstruzioneContinua {
  readonly tipoNodo: "IstruzioneContinua";
  readonly intervallo: IntervalloSorgente;
}

export interface IstruzioneProva {
  readonly tipoNodo: "IstruzioneProva";
  readonly bloccoProva: Blocco;
  readonly nomeErrore?: string;
  readonly bloccoCattura?: Blocco;
  readonly bloccoInfine?: Blocco;
  readonly intervallo: IntervalloSorgente;
}

export interface IstruzioneLancia {
  readonly tipoNodo: "IstruzioneLancia";
  readonly espressione: NodoEspressione;
  readonly intervallo: IntervalloSorgente;
}

export type NodoIstruzione =
  | DichiarazioneVariabile
  | DichiarazioneFunzione
  | DichiarazioneTipo
  | Blocco
  | IstruzioneEspressione
  | IstruzioneSe
  | IstruzioneScegli
  | IstruzioneMentre
  | IstruzionePerClassico
  | IstruzionePerIterazione
  | IstruzioneRitorna
  | IstruzioneInterrompi
  | IstruzioneContinua
  | IstruzioneProva
  | IstruzioneLancia;

// --- Espressioni ---

export type TipoLetterale = "numero" | "testo" | "booleano" | "nullo";

export interface Letterale {
  readonly tipoNodo: "Letterale";
  readonly valore: number | string | boolean | null;
  readonly tipoLetterale: TipoLetterale;
  readonly intervallo: IntervalloSorgente;
}

export interface TestoInterpolato {
  readonly tipoNodo: "TestoInterpolato";
  readonly parti: readonly (string | NodoEspressione)[];
  readonly intervallo: IntervalloSorgente;
}

export interface Identificatore {
  readonly tipoNodo: "Identificatore";
  readonly nome: string;
  readonly intervallo: IntervalloSorgente;
}

export interface ListaLetterale {
  readonly tipoNodo: "ListaLetterale";
  readonly elementi: readonly NodoEspressione[];
  readonly intervallo: IntervalloSorgente;
}

export interface ProprietaOggetto {
  readonly chiave: string;
  readonly valore: NodoEspressione;
  readonly intervallo: IntervalloSorgente;
}

export interface OggettoLetterale {
  readonly tipoNodo: "OggettoLetterale";
  readonly proprieta: readonly ProprietaOggetto[];
  readonly intervallo: IntervalloSorgente;
}

export interface FunzioneEspressione {
  readonly tipoNodo: "FunzioneEspressione";
  readonly parametri: readonly Parametro[];
  readonly tipoRitorno?: NodoTipo;
  readonly corpo: Blocco | NodoEspressione;
  readonly stile: "funzione" | "freccia";
  readonly intervallo: IntervalloSorgente;
}

export type OperatoreUnario = "-" | "+" | "non" | "tipoDi";

export interface EspressioneUnaria {
  readonly tipoNodo: "EspressioneUnaria";
  readonly operatore: OperatoreUnario;
  readonly operando: NodoEspressione;
  readonly intervallo: IntervalloSorgente;
}

export type OperatoreBinario =
  | "+"
  | "-"
  | "*"
  | "/"
  | "%"
  | "**"
  | "=="
  | "!="
  | "<"
  | "<="
  | ">"
  | ">="
  | "e"
  | "o";

export interface EspressioneBinaria {
  readonly tipoNodo: "EspressioneBinaria";
  readonly operatore: OperatoreBinario;
  readonly sinistra: NodoEspressione;
  readonly destra: NodoEspressione;
  readonly intervallo: IntervalloSorgente;
}

export interface EspressioneTernaria {
  readonly tipoNodo: "EspressioneTernaria";
  readonly condizione: NodoEspressione;
  readonly seVero: NodoEspressione;
  readonly seFalso: NodoEspressione;
  readonly intervallo: IntervalloSorgente;
}

export type OperatoreAssegnazione = "=" | "+=" | "-=" | "*=" | "/=";
export type BersaglioAssegnazione = Identificatore | AccessoProprieta | AccessoIndice;

export interface Assegnazione {
  readonly tipoNodo: "Assegnazione";
  readonly bersaglio: BersaglioAssegnazione;
  readonly operatore: OperatoreAssegnazione;
  readonly valore: NodoEspressione;
  readonly intervallo: IntervalloSorgente;
}

export interface Chiamata {
  readonly tipoNodo: "Chiamata";
  readonly chiamato: NodoEspressione;
  readonly argomenti: readonly NodoEspressione[];
  readonly intervallo: IntervalloSorgente;
}

export interface AccessoProprieta {
  readonly tipoNodo: "AccessoProprieta";
  readonly oggetto: NodoEspressione;
  readonly proprieta: string;
  readonly intervallo: IntervalloSorgente;
}

export interface AccessoIndice {
  readonly tipoNodo: "AccessoIndice";
  readonly oggetto: NodoEspressione;
  readonly indice: NodoEspressione;
  readonly intervallo: IntervalloSorgente;
}

export type NodoEspressione =
  | Letterale
  | TestoInterpolato
  | Identificatore
  | ListaLetterale
  | OggettoLetterale
  | FunzioneEspressione
  | EspressioneUnaria
  | EspressioneBinaria
  | EspressioneTernaria
  | Assegnazione
  | Chiamata
  | AccessoProprieta
  | AccessoIndice;

// --- Annotazioni di Tipo ---

export type NomeTipoPrimitivo =
  | "numero"
  | "testo"
  | "booleano"
  | "vuoto"
  | "nullo"
  | "qualsiasi";

export interface TipoPrimitivo {
  readonly tipoNodo: "TipoPrimitivo";
  readonly nome: NomeTipoPrimitivo;
  readonly intervallo: IntervalloSorgente;
}

export interface TipoRiferimento {
  readonly tipoNodo: "TipoRiferimento";
  readonly nome: string;
  readonly intervallo: IntervalloSorgente;
}

export interface TipoLista {
  readonly tipoNodo: "TipoLista";
  readonly elemento: NodoTipo;
  readonly intervallo: IntervalloSorgente;
}

export interface CampoTipoOggetto {
  readonly nome: string;
  readonly tipo: NodoTipo;
  readonly opzionale?: boolean;
  readonly intervallo: IntervalloSorgente;
}

export interface TipoOggetto {
  readonly tipoNodo: "TipoOggetto";
  readonly campi: readonly CampoTipoOggetto[];
  readonly intervallo: IntervalloSorgente;
}

export interface ParametroTipoFunzione {
  readonly nome?: string;
  readonly tipo: NodoTipo;
}

export interface TipoFunzione {
  readonly tipoNodo: "TipoFunzione";
  readonly parametri: readonly ParametroTipoFunzione[];
  readonly ritorno: NodoTipo;
  readonly intervallo: IntervalloSorgente;
}

export interface TipoUnione {
  readonly tipoNodo: "TipoUnione";
  readonly membri: readonly NodoTipo[];
  readonly intervallo: IntervalloSorgente;
}

export type NodoTipo =
  | TipoPrimitivo
  | TipoRiferimento
  | TipoLista
  | TipoOggetto
  | TipoFunzione
  | TipoUnione;
