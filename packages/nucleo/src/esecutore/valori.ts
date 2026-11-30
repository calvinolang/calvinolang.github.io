import type { IntervalloSorgente } from "../diagnostica/tipi.js";
import type { Blocco, NodoEspressione, Parametro } from "../sintassi/ast.js";
import type { AmbienteValori } from "./ambiente.js";

export interface ContestoChiamataNativa {
  readonly intervallo: IntervalloSorgente;
  readonly stampaRiga: (riga: string) => void;
  readonly invocaFunzione: (
    funzione: ValoreFunzioneUtente | ValoreFunzioneNativa,
    argomenti: readonly ValoreCalvino[],
    intervallo: IntervalloSorgente,
  ) => ValoreCalvino;
  readonly lanciaErrore: (
    codice: string,
    messaggio: string,
    suggerimento: string,
    intervallo?: IntervalloSorgente,
  ) => never;
}

export interface ValoreNumero {
  readonly genere: "numero";
  readonly valore: number;
}

export interface ValoreTesto {
  readonly genere: "testo";
  readonly valore: string;
}

export interface ValoreBooleano {
  readonly genere: "booleano";
  readonly valore: boolean;
}

export interface ValoreNullo {
  readonly genere: "nullo";
}

export interface ValoreVuoto {
  readonly genere: "vuoto";
}

export interface ValoreLista {
  readonly genere: "lista";
  readonly elementi: ValoreCalvino[];
}

export interface ValoreOggetto {
  readonly genere: "oggetto";
  readonly proprieta: Map<string, ValoreCalvino>;
}

export interface ValoreFunzioneUtente {
  readonly genere: "funzioneUtente";
  readonly nome?: string;
  readonly parametri: readonly Parametro[];
  readonly corpo: Blocco | NodoEspressione;
  readonly chiusura: AmbienteValori;
}

export interface ValoreFunzioneNativa {
  readonly genere: "funzioneNativa";
  readonly nome: string;
  readonly chiama: (
    argomenti: readonly ValoreCalvino[],
    contesto: ContestoChiamataNativa,
  ) => ValoreCalvino;
}

export type ValoreCalvino =
  | ValoreNumero
  | ValoreTesto
  | ValoreBooleano
  | ValoreNullo
  | ValoreVuoto
  | ValoreLista
  | ValoreOggetto
  | ValoreFunzioneUtente
  | ValoreFunzioneNativa;

export const VALORE_NULLO: ValoreNullo = { genere: "nullo" };
export const VALORE_VUOTO: ValoreVuoto = { genere: "vuoto" };
export const VALORE_VERO: ValoreBooleano = { genere: "booleano", valore: true };
export const VALORE_FALSO: ValoreBooleano = { genere: "booleano", valore: false };

export function valoreNumero(valore: number): ValoreNumero {
  // Normalizza -0 in 0 per evitare sorprese didattiche
  const normalizzato = Object.is(valore, -0) ? 0 : valore;
  return { genere: "numero", valore: normalizzato };
}

export function valoreTesto(valore: string): ValoreTesto {
  return { genere: "testo", valore };
}

export function valoreBooleano(valore: boolean): ValoreBooleano {
  return valore ? VALORE_VERO : VALORE_FALSO;
}

export function valoreLista(elementi: ValoreCalvino[]): ValoreLista {
  return { genere: "lista", elementi };
}

export function valoreOggetto(proprieta: Map<string, ValoreCalvino>): ValoreOggetto {
  return { genere: "oggetto", proprieta };
}

export function eNumeroFinito(n: number): boolean {
  return typeof n === "number" && Number.isFinite(n);
}

export function tipoDiValore(valore: ValoreCalvino): string {
  switch (valore.genere) {
    case "numero":
      return "numero";
    case "testo":
      return "testo";
    case "booleano":
      return "booleano";
    case "nullo":
      return "nullo";
    case "vuoto":
      return "vuoto";
    case "lista":
      return "lista";
    case "oggetto":
      return "oggetto";
    case "funzioneUtente":
    case "funzioneNativa":
      return "funzione";
  }
}

export function uguaglianzaStretta(a: ValoreCalvino, b: ValoreCalvino): boolean {
  if (a.genere !== b.genere) {
    return false;
  }
  switch (a.genere) {
    case "numero":
      return a.valore === (b as ValoreNumero).valore;
    case "testo":
      return a.valore === (b as ValoreTesto).valore;
    case "booleano":
      return a.valore === (b as ValoreBooleano).valore;
    case "nullo":
    case "vuoto":
      return true;
    case "lista": {
      const listaB = b as ValoreLista;
      if (a.elementi.length !== listaB.elementi.length) return false;
      for (let i = 0; i < a.elementi.length; i++) {
        if (!uguaglianzaStretta(a.elementi[i], listaB.elementi[i])) return false;
      }
      return true;
    }
    case "oggetto": {
      const oggB = b as ValoreOggetto;
      if (a.proprieta.size !== oggB.proprieta.size) return false;
      for (const [k, v] of a.proprieta.entries()) {
        if (!oggB.proprieta.has(k)) return false;
        if (!uguaglianzaStretta(v, oggB.proprieta.get(k)!)) return false;
      }
      return true;
    }
    case "funzioneUtente":
    case "funzioneNativa":
      return a === b;
  }
}

export function formattaValore(
  valore: ValoreCalvino,
  modalita: "stampa" | "console" = "stampa",
): string {
  return formattaValoreInterno(valore, modalita, new Set<object>());
}

function formattaValoreInterno(
  valore: ValoreCalvino,
  modalita: "stampa" | "console",
  visitati: Set<object>,
): string {
  switch (valore.genere) {
    case "numero":
      return String(valore.valore);
    case "testo":
      return modalita === "console" ? JSON.stringify(valore.valore) : valore.valore;
    case "booleano":
      return valore.valore ? "vero" : "falso";
    case "nullo":
      return "nullo";
    case "vuoto":
      return "vuoto";
    case "lista": {
      if (visitati.has(valore)) return "[...]";
      visitati.add(valore);
      const parti = valore.elementi.map((el) => formattaValoreInterno(el, "console", visitati));
      visitati.delete(valore);
      return `[${parti.join(", ")}]`;
    }
    case "oggetto": {
      if (visitati.has(valore)) return "{ ... }";
      if (valore.proprieta.size === 0) return "{}";
      visitati.add(valore);
      const parti: string[] = [];
      for (const [k, v] of valore.proprieta.entries()) {
        parti.push(`${k}: ${formattaValoreInterno(v, "console", visitati)}`);
      }
      visitati.delete(valore);
      return `{ ${parti.join(", ")} }`;
    }
    case "funzioneUtente":
      return valore.nome ? `<funzione ${valore.nome}>` : "<funzione anonima>";
    case "funzioneNativa":
      return `<funzione ${valore.nome}>`;
  }
}
