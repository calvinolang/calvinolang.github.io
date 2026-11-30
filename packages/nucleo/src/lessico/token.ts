import type { IntervalloSorgente } from "../diagnostica/tipi.js";

export type TipoToken =
  // Parole chiave riservate del linguaggio
  | "Costante"
  | "Variabile"
  | "Funzione"
  | "Ritorna"
  | "Se"
  | "Altrimenti"
  | "Mentre"
  | "Per"
  | "Di"
  | "In"
  | "Interrompi"
  | "Continua"
  | "Scegli"
  | "Caso"
  | "Predefinito"
  | "Vero"
  | "Falso"
  | "E"
  | "O"
  | "Non"
  | "Nullo"
  | "Tipo"
  | "TipoDi"
  | "Prova"
  | "Cattura"
  | "Infine"
  | "Lancia"
  // Token speciali per diagnostica didattica immediata
  | "ParolaVietataOOP"
  | "UguaglianzaStrettaJS"
  | "OperatoreLogicoJS"
  // Letterali e identificatori
  | "Identificatore"
  | "Numero"
  | "Testo"
  | "TemplateSemplice"
  | "TemplateInizio"
  | "TemplateMezzo"
  | "TemplateFine"
  // Operatori
  | "Piu"
  | "Meno"
  | "Asterisco"
  | "Barra"
  | "Percento"
  | "Potenza"
  | "Uguale"
  | "PiuUguale"
  | "MenoUguale"
  | "AsteriscoUguale"
  | "BarraUguale"
  | "UgualeUguale"
  | "Diverso"
  | "Minore"
  | "MinoreUguale"
  | "Maggiore"
  | "MaggioreUguale"
  | "Freccia"
  | "Interrogativo"
  | "BarraVerticale"
  // Punteggiatura
  | "TondaAperta"
  | "TondaChiusa"
  | "GraffaAperta"
  | "GraffaChiusa"
  | "QuadraAperta"
  | "QuadraChiusa"
  | "Virgola"
  | "Punto"
  | "DuePunti"
  | "PuntoEVirgola"
  // Fine sorgente
  | "FineFile";

export interface Token {
  readonly tipo: TipoToken;
  readonly lessema: string;
  readonly valore: number | string | boolean | null | undefined;
  readonly intervallo: IntervalloSorgente;
  readonly precedutoDaACapo: boolean;
}

export const PAROLE_CHIAVE: ReadonlyMap<string, TipoToken> = new Map<string, TipoToken>([
  ["costante", "Costante"],
  ["variabile", "Variabile"],
  ["funzione", "Funzione"],
  ["ritorna", "Ritorna"],
  ["se", "Se"],
  ["altrimenti", "Altrimenti"],
  ["mentre", "Mentre"],
  ["per", "Per"],
  ["di", "Di"],
  ["in", "In"],
  ["interrompi", "Interrompi"],
  ["continua", "Continua"],
  ["scegli", "Scegli"],
  ["caso", "Caso"],
  ["predefinito", "Predefinito"],
  ["vero", "Vero"],
  ["falso", "Falso"],
  ["e", "E"],
  ["o", "O"],
  ["non", "Non"],
  ["nullo", "Nullo"],
  ["tipo", "Tipo"],
  ["tipoDi", "TipoDi"],
  ["prova", "Prova"],
  ["cattura", "Cattura"],
  ["infine", "Infine"],
  ["lancia", "Lancia"],
]);

export const PAROLE_VIETATE_OOP: ReadonlySet<string> = new Set<string>([
  "class",
  "classe",
  "extends",
  "estende",
  "implements",
  "implementa",
  "this",
  "questo",
  "new",
  "nuovo",
  "super",
]);
