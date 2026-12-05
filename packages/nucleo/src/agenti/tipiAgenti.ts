import type { ValoreCalvino } from "../esecutore/valori.js";
import type { CallbackRegistrato, ColoreCalvino } from "../grafica/tipiGrafica.js";
import type { GeneratoreCasuale } from "./casuale.js";

export const DIMENSIONE_MAX_MONDO = 100;
export const DIMENSIONE_CELLA_MIN = 4;
export const DIMENSIONE_CELLA_MAX = 40;
export const MAX_AGENTI_VIVI = 2000;
export const PPS_MINIMO = 1;
export const PPS_MASSIMO = 60;
export const PPS_PREDEFINITO = 15;
export const MAX_TRACCE_PENNA = 20_000;

export type FormaAgente = "freccia" | "cerchio" | "quadrato" | "triangolo";

export const FORME_AGENTE: readonly FormaAgente[] = [
  "freccia",
  "cerchio",
  "quadrato",
  "triangolo",
];

export interface OpzioniMondoAgenti {
  readonly toroidale: boolean;
  readonly dimensioneCella: number;
  readonly sfondo: ColoreCalvino;
}

export interface DatiCella {
  readonly x: number;
  readonly y: number;
  colore: ColoreCalvino;
  readonly proprieta: Map<string, ValoreCalvino>;
}

export interface DatiAgente {
  readonly id: number;
  readonly specie: string;
  x: number;
  y: number;
  direzione: number;
  colore: ColoreCalvino;
  dimensione: number;
  forma: FormaAgente;
  pennaGiu: boolean;
  vivo: boolean;
  readonly proprieta: Map<string, ValoreCalvino>;
}

export interface TracciaPenna {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly colore: ColoreCalvino;
}

export interface IstantaneaCella {
  readonly x: number;
  readonly y: number;
  readonly colore: ColoreCalvino;
}

export interface IstantaneaAgente {
  readonly id: number;
  readonly specie: string;
  readonly x: number;
  readonly y: number;
  readonly direzione: number;
  readonly colore: ColoreCalvino;
  readonly dimensione: number;
  readonly forma: FormaAgente;
}

export interface IstantaneaMondoAgenti {
  readonly mondoCreato: boolean;
  readonly larghezza: number;
  readonly altezza: number;
  readonly dimensioneCella: number;
  readonly toroidale: boolean;
  readonly sfondo: ColoreCalvino;
  readonly passo: number;
  readonly numeroAgenti: number;
  readonly haPassoAutomatico: boolean;
  readonly simulazioneAttiva: boolean;
  readonly passiAlSecondo: number;
  readonly celle: readonly IstantaneaCella[];
  readonly tracce: readonly TracciaPenna[];
  readonly agenti: readonly IstantaneaAgente[];
}

export interface IstantaneaStatoAgenti {
  readonly mondoCreato: boolean;
  readonly larghezza: number;
  readonly altezza: number;
  readonly passo: number;
  readonly numeroAgenti: number;
  readonly haPassoAutomatico: boolean;
  readonly simulazioneAttiva: boolean;
}

export interface DriverAgenti {
  aggiornaMondo(istantanea: IstantaneaMondoAgenti): void;
  impostaCiclo(attiva: boolean, passiAlSecondo: number): void;
  impostaPassiAlSecondo(pps: number): void;
  ferma(): void;
  riprendi(): void;
  azzera(): void;
}

export interface DriverAgentiRegistratore extends DriverAgenti {
  haCreatoMondo(): boolean;
  readonly ultimaIstantanea: IstantaneaMondoAgenti | null;
  readonly conteggioAggiornamenti: number;
  readonly simulazioneAttiva: boolean;
  readonly passiAlSecondo: number;
}

export interface StatoMondoAgenti {
  mondoCreato: boolean;
  larghezza: number;
  altezza: number;
  dimensioneCella: number;
  toroidale: boolean;
  sfondo: ColoreCalvino;
  passo: number;
  passiAlSecondo: number;
  simulazioneAttiva: boolean;
  fnPasso: CallbackRegistrato | null;
  celle: DatiCella[];
  agenti: DatiAgente[];
  prossimoId: number;
  tracce: TracciaPenna[];
  generatore: GeneratoreCasuale;
  driver: DriverAgenti | null;
  sorgenteCorrente: string;
  suMondoCreato?: () => void;
}
