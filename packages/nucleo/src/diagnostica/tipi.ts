import type { DriverAgenti } from "../agenti/tipiAgenti.js";
import type { ValoreCalvino } from "../esecutore/valori.js";
import type { DriverGrafico } from "../grafica/tipiGrafica.js";

export const MAX_PROFONDITA_RICORSIONE_PREDEFINITA = 500;
export const MAX_PASSI_ESECUZIONE_PREDEFINITO = 1_000_000;

export interface Posizione {
  readonly riga: number;
  readonly colonna: number;
  readonly offset: number;
}

export interface IntervalloSorgente extends Posizione {
  readonly lunghezza: number;
  readonly origine: string;
}

export type CategoriaErrore =
  | "Errore lessicale"
  | "Errore di sintassi"
  | "Errore di tipo"
  | "Errore di esecuzione";

export interface Diagnostica {
  readonly codice: string;
  readonly categoria: CategoriaErrore;
  readonly origine: string;
  readonly riga: number;
  readonly colonna: number;
  readonly lunghezza: number;
  readonly rigaCodice: string;
  readonly messaggio: string;
  readonly suggerimento: string;
}

export interface OpzioniEsecuzione {
  readonly origine?: string;
  readonly suStampa?: (riga: string) => void;
  readonly maxProfonditaRicorsione?: number;
  readonly maxPassiEsecuzione?: number;
  readonly driverGrafico?: DriverGrafico;
  readonly suErroreGrafico?: (diagnostica: Diagnostica) => void;
  readonly driverAgenti?: DriverAgenti;
  readonly suErroreAgenti?: (diagnostica: Diagnostica) => void;
}

export interface RisultatoVerifica {
  readonly valido: boolean;
  readonly errori: readonly Diagnostica[];
}

export interface RisultatoEsecuzione {
  readonly successo: boolean;
  readonly haValore: boolean;
  readonly valore?: ValoreCalvino;
  readonly stampe: readonly string[];
  readonly errori: readonly Diagnostica[];
}
