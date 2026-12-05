import { valoreNumero } from "../esecutore/valori.js";
import { COLORI_ITALIANI } from "../grafica/colori.js";
import type { ColoreCalvino } from "../grafica/tipiGrafica.js";
import { creaGeneratoreCasuale } from "./casuale.js";
import {
  DIMENSIONE_CELLA_MAX,
  DIMENSIONE_CELLA_MIN,
  MAX_TRACCE_PENNA,
  PPS_PREDEFINITO,
  type DatiAgente,
  type DatiCella,
  type DriverAgenti,
  type IstantaneaMondoAgenti,
  type OpzioniMondoAgenti,
  type StatoMondoAgenti,
} from "./tipiAgenti.js";

const COLORE_NERO = COLORI_ITALIANI.nero;
const COLORE_CIANO = COLORI_ITALIANI.ciano;

export function calcolaDimensioneCellaPredefinita(
  larghezza: number,
  altezza: number,
): number {
  const latoMax = Math.max(larghezza, altezza);
  const ideale = Math.floor(420 / latoMax);
  return Math.max(DIMENSIONE_CELLA_MIN, Math.min(DIMENSIONE_CELLA_MAX, ideale));
}

export function creaStatoMondoAgenti(
  driver: DriverAgenti | null = null,
): StatoMondoAgenti {
  return {
    mondoCreato: false,
    larghezza: 0,
    altezza: 0,
    dimensioneCella: 14,
    toroidale: true,
    sfondo: COLORE_NERO,
    passo: 0,
    passiAlSecondo: PPS_PREDEFINITO,
    simulazioneAttiva: false,
    fnPasso: null,
    celle: [],
    agenti: [],
    prossimoId: 1,
    tracce: [],
    generatore: creaGeneratoreCasuale(),
    driver,
    sorgenteCorrente: "",
  };
}

export function inizializzaMondo(
  stato: StatoMondoAgenti,
  larghezza: number,
  altezza: number,
  opzioni: OpzioniMondoAgenti,
): void {
  stato.mondoCreato = true;
  stato.larghezza = larghezza;
  stato.altezza = altezza;
  stato.toroidale = opzioni.toroidale;
  stato.dimensioneCella = opzioni.dimensioneCella;
  stato.sfondo = opzioni.sfondo;
  stato.passo = 0;
  stato.simulazioneAttiva = false;
  stato.fnPasso = null;
  stato.agenti = [];
  stato.prossimoId = 1;
  stato.tracce = [];
  stato.celle = [];

  for (let y = 0; y < altezza; y += 1) {
    for (let x = 0; x < larghezza; x += 1) {
      stato.celle.push({
        x,
        y,
        colore: opzioni.sfondo,
        proprieta: new Map(),
      });
    }
  }

  stato.suMondoCreato?.();
  notificaDriverAgenti(stato);
}

export function azzeraContenutoMondo(stato: StatoMondoAgenti): void {
  stato.passo = 0;
  stato.agenti = [];
  stato.prossimoId = 1;
  stato.tracce = [];
  for (const cella of stato.celle) {
    cella.colore = stato.sfondo;
    cella.proprieta.clear();
  }
  notificaDriverAgenti(stato);
}

export function azzeraStatoMondoAgenti(stato: StatoMondoAgenti): void {
  stato.mondoCreato = false;
  stato.larghezza = 0;
  stato.altezza = 0;
  stato.passo = 0;
  stato.passiAlSecondo = PPS_PREDEFINITO;
  stato.simulazioneAttiva = false;
  stato.fnPasso = null;
  stato.celle = [];
  stato.agenti = [];
  stato.prossimoId = 1;
  stato.tracce = [];
  stato.driver?.azzera();
}

export function normalizzaAngolo(gradi: number): number {
  const m = gradi % 360;
  return m < 0 ? m + 360 : m;
}

export function avvolgiCoordinata(valore: number, limite: number): number {
  const m = valore % limite;
  return m < 0 ? m + limite : m;
}

export function limitaCoordinata(valore: number, limite: number): number {
  const eps = 1e-6;
  if (valore < 0) return 0;
  if (valore >= limite) return Math.max(0, limite - eps);
  return valore;
}

export function ottieniCella(
  stato: StatoMondoAgenti,
  x: number,
  y: number,
): DatiCella | null {
  const ix = Math.floor(x);
  const iy = Math.floor(y);

  if (stato.toroidale) {
    const wx = ((ix % stato.larghezza) + stato.larghezza) % stato.larghezza;
    const wy = ((iy % stato.altezza) + stato.altezza) % stato.altezza;
    return stato.celle[wy * stato.larghezza + wx] ?? null;
  }

  if (ix < 0 || ix >= stato.larghezza || iy < 0 || iy >= stato.altezza) {
    return null;
  }
  return stato.celle[iy * stato.larghezza + ix] ?? null;
}

export function creaNuovoAgente(
  stato: StatoMondoAgenti,
  specie: string,
  base?: DatiAgente,
): DatiAgente {
  const agente: DatiAgente = base
    ? {
        id: stato.prossimoId++,
        specie: base.specie,
        x: base.x,
        y: base.y,
        direzione: base.direzione,
        colore: base.colore,
        dimensione: base.dimensione,
        forma: base.forma,
        pennaGiu: false,
        vivo: true,
        proprieta: new Map(base.proprieta),
      }
    : {
        id: stato.prossimoId++,
        specie,
        x: stato.generatore.tra(0, stato.larghezza),
        y: stato.generatore.tra(0, stato.altezza),
        direzione: stato.generatore.tra(0, 360),
        colore: COLORE_CIANO,
        dimensione: 1,
        forma: "freccia",
        pennaGiu: false,
        vivo: true,
        proprieta: new Map(),
      };

  stato.agenti.push(agente);
  return agente;
}

export function rimuoviAgente(stato: StatoMondoAgenti, agente: DatiAgente): void {
  if (!agente.vivo) return;
  agente.vivo = false;
  const idx = stato.agenti.indexOf(agente);
  if (idx !== -1) {
    stato.agenti.splice(idx, 1);
  }
}

export function spostaAgenteAvanti(
  stato: StatoMondoAgenti,
  agente: DatiAgente,
  distanza: number,
): void {
  const rad = (agente.direzione * Math.PI) / 180;
  const xPrecedente = agente.x;
  const yPrecedente = agente.y;
  const nx = xPrecedente + Math.cos(rad) * distanza;
  const ny = yPrecedente + Math.sin(rad) * distanza;

  if (stato.toroidale) {
    const avvolto =
      nx < 0 || nx >= stato.larghezza || ny < 0 || ny >= stato.altezza;
    agente.x = avvolgiCoordinata(nx, stato.larghezza);
    agente.y = avvolgiCoordinata(ny, stato.altezza);
    if (agente.pennaGiu && !avvolto) {
      aggiungiTraccia(stato, xPrecedente, yPrecedente, agente.x, agente.y, agente.colore);
    }
  } else {
    agente.x = limitaCoordinata(nx, stato.larghezza);
    agente.y = limitaCoordinata(ny, stato.altezza);
    if (agente.pennaGiu) {
      aggiungiTraccia(stato, xPrecedente, yPrecedente, agente.x, agente.y, agente.colore);
    }
  }
}

export function spostaAgenteA(
  stato: StatoMondoAgenti,
  agente: DatiAgente,
  x: number,
  y: number,
): void {
  const xPrecedente = agente.x;
  const yPrecedente = agente.y;

  if (stato.toroidale) {
    const avvolto =
      x < 0 || x >= stato.larghezza || y < 0 || y >= stato.altezza;
    agente.x = avvolgiCoordinata(x, stato.larghezza);
    agente.y = avvolgiCoordinata(y, stato.altezza);
    if (agente.pennaGiu && !avvolto) {
      aggiungiTraccia(stato, xPrecedente, yPrecedente, agente.x, agente.y, agente.colore);
    }
  } else {
    agente.x = limitaCoordinata(x, stato.larghezza);
    agente.y = limitaCoordinata(y, stato.altezza);
    if (agente.pennaGiu) {
      aggiungiTraccia(stato, xPrecedente, yPrecedente, agente.x, agente.y, agente.colore);
    }
  }
}

function aggiungiTraccia(
  stato: StatoMondoAgenti,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  colore: ColoreCalvino,
): void {
  if (stato.tracce.length >= MAX_TRACCE_PENNA) {
    stato.tracce.shift();
  }
  stato.tracce.push({ x1, y1, x2, y2, colore });
}

export function deltaCoordinate(
  stato: StatoMondoAgenti,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): { dx: number; dy: number } {
  let dx = x2 - x1;
  let dy = y2 - y1;
  if (stato.toroidale) {
    if (dx > stato.larghezza / 2) dx -= stato.larghezza;
    else if (dx < -stato.larghezza / 2) dx += stato.larghezza;

    if (dy > stato.altezza / 2) dy -= stato.altezza;
    else if (dy < -stato.altezza / 2) dy += stato.altezza;
  }
  return { dx, dy };
}

export function distanzaMondo(
  stato: StatoMondoAgenti,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const { dx, dy } = deltaCoordinate(stato, x1, y1, x2, y2);
  return Math.hypot(dx, dy);
}

export function angoloVerso(
  stato: StatoMondoAgenti,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const { dx, dy } = deltaCoordinate(stato, x1, y1, x2, y2);
  if (dx === 0 && dy === 0) return 0;
  return normalizzaAngolo((Math.atan2(dy, dx) * 180) / Math.PI);
}

export function viciniCella(
  stato: StatoMondoAgenti,
  x: number,
  y: number,
  includiDiagonali: boolean,
): DatiCella[] {
  const spostamenti = includiDiagonali
    ? [
        [-1, -1],
        [0, -1],
        [1, -1],
        [-1, 0],
        [1, 0],
        [-1, 1],
        [0, 1],
        [1, 1],
      ]
    : [
        [0, -1],
        [-1, 0],
        [1, 0],
        [0, 1],
      ];

  const risultati: DatiCella[] = [];
  const visti = new Set<DatiCella>();
  for (const [dx, dy] of spostamenti) {
    const vicina = ottieniCella(stato, x + dx, y + dy);
    if (vicina && !(vicina.x === x && vicina.y === y) && !visti.has(vicina)) {
      visti.add(vicina);
      risultati.push(vicina);
    }
  }
  return risultati;
}

export function diffondiProprieta(
  stato: StatoMondoAgenti,
  chiave: string,
  tasso: number,
): void {
  const totale = stato.celle.length;
  const vecchi = new Float64Array(totale);
  const nuovi = new Float64Array(totale);
  const presenti = new Uint8Array(totale);

  for (let i = 0; i < totale; i += 1) {
    const val = stato.celle[i].proprieta.get(chiave);
    if (val && val.genere === "numero") {
      vecchi[i] = val.valore;
      presenti[i] = 1;
    }
  }

  for (let i = 0; i < totale; i += 1) {
    const valore = vecchi[i];
    if (valore === 0) continue;

    const cella = stato.celle[i];
    const vicini = viciniCella(stato, cella.x, cella.y, true);
    if (vicini.length === 0) {
      nuovi[i] += valore;
      continue;
    }

    const quotaDiffusa = valore * tasso;
    const quotaPerVicino = quotaDiffusa / vicini.length;
    nuovi[i] += valore - quotaDiffusa;
    for (const v of vicini) {
      const idxVicino = v.y * stato.larghezza + v.x;
      nuovi[idxVicino] += quotaPerVicino;
      presenti[idxVicino] = 1;
    }
  }

  for (let i = 0; i < totale; i += 1) {
    if (presenti[i] === 1 || nuovi[i] !== 0) {
      stato.celle[i].proprieta.set(chiave, valoreNumero(nuovi[i]));
    }
  }

  notificaDriverAgenti(stato);
}

export function evaporaProprieta(
  stato: StatoMondoAgenti,
  chiave: string,
  fattore: number,
): void {
  const moltiplicatore = 1 - fattore;
  for (const cella of stato.celle) {
    const val = cella.proprieta.get(chiave);
    if (val && val.genere === "numero") {
      cella.proprieta.set(chiave, valoreNumero(val.valore * moltiplicatore));
    }
  }
  notificaDriverAgenti(stato);
}

export function formattaColoreInTesto(colore: ColoreCalvino): string {
  const nomiCanonici: ReadonlyArray<[string, ColoreCalvino]> = [
    ["bianco", COLORI_ITALIANI.bianco],
    ["nero", COLORI_ITALIANI.nero],
    ["rosso", COLORI_ITALIANI.rosso],
    ["verde", COLORI_ITALIANI.verde],
    ["blu", COLORI_ITALIANI.blu],
    ["giallo", COLORI_ITALIANI.giallo],
    ["arancione", COLORI_ITALIANI.arancione],
    ["viola", COLORI_ITALIANI.viola],
    ["rosa", COLORI_ITALIANI.rosa],
    ["azzurro", COLORI_ITALIANI.azzurro],
    ["ciano", COLORI_ITALIANI.ciano],
    ["magenta", COLORI_ITALIANI.magenta],
    ["grigio", COLORI_ITALIANI.grigio],
    ["grigioChiaro", COLORI_ITALIANI.grigiochiaro],
    ["grigioScuro", COLORI_ITALIANI.grigioscuro],
    ["marrone", COLORI_ITALIANI.marrone],
    ["oro", COLORI_ITALIANI.oro],
    ["argento", COLORI_ITALIANI.argento],
    ["trasparente", COLORI_ITALIANI.trasparente],
  ];

  for (const [nome, c] of nomiCanonici) {
    if (c.r === colore.r && c.g === colore.g && c.b === colore.b && c.a === colore.a) {
      return nome;
    }
  }

  const hex = (n: number): string => Math.round(n).toString(16).padStart(2, "0");
  if (colore.a === 255) {
    return `#${hex(colore.r)}${hex(colore.g)}${hex(colore.b)}`;
  }
  return `#${hex(colore.r)}${hex(colore.g)}${hex(colore.b)}${hex(colore.a)}`;
}

export function creaIstantaneaMondo(stato: StatoMondoAgenti): IstantaneaMondoAgenti {
  return {
    mondoCreato: stato.mondoCreato,
    larghezza: stato.larghezza,
    altezza: stato.altezza,
    dimensioneCella: stato.dimensioneCella,
    toroidale: stato.toroidale,
    sfondo: stato.sfondo,
    passo: stato.passo,
    numeroAgenti: stato.agenti.length,
    haPassoAutomatico: stato.fnPasso !== null,
    simulazioneAttiva: stato.simulazioneAttiva,
    passiAlSecondo: stato.passiAlSecondo,
    celle: stato.celle.map((c) => ({ x: c.x, y: c.y, colore: c.colore })),
    tracce: [...stato.tracce],
    agenti: stato.agenti.map((a) => ({
      id: a.id,
      specie: a.specie,
      x: a.x,
      y: a.y,
      direzione: a.direzione,
      colore: a.colore,
      dimensione: a.dimensione,
      forma: a.forma,
    })),
  };
}

export function notificaDriverAgenti(stato: StatoMondoAgenti): void {
  if (!stato.driver || !stato.mondoCreato) {
    return;
  }
  stato.driver.aggiornaMondo(creaIstantaneaMondo(stato));
}
