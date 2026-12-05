import { suggerisciSimile } from "../diagnostica/suggerimenti.js";
import {
  eNumeroFinito,
  tipoDiValore,
  type ContestoChiamataNativa,
  type ValoreCalvino,
} from "../esecutore/valori.js";
import type { ColoreCalvino } from "./tipiGrafica.js";

export const COLORI_ITALIANI: Readonly<Record<string, ColoreCalvino>> = {
  bianco: { r: 255, g: 255, b: 255, a: 255 },
  nero: { r: 0, g: 0, b: 0, a: 255 },
  rosso: { r: 229, g: 57, b: 53, a: 255 },
  verde: { r: 67, g: 160, b: 71, a: 255 },
  blu: { r: 30, g: 136, b: 229, a: 255 },
  giallo: { r: 253, g: 216, b: 53, a: 255 },
  arancione: { r: 251, g: 140, b: 0, a: 255 },
  viola: { r: 142, g: 36, b: 170, a: 255 },
  rosa: { r: 236, g: 64, b: 122, a: 255 },
  azzurro: { r: 41, g: 182, b: 246, a: 255 },
  ciano: { r: 0, g: 188, b: 212, a: 255 },
  magenta: { r: 216, g: 27, b: 96, a: 255 },
  grigio: { r: 158, g: 158, b: 158, a: 255 },
  grigiochiaro: { r: 224, g: 224, b: 224, a: 255 },
  grigioscuro: { r: 97, g: 97, b: 97, a: 255 },
  marrone: { r: 121, g: 85, b: 72, a: 255 },
  oro: { r: 255, g: 193, b: 7, a: 255 },
  argento: { r: 192, g: 192, b: 192, a: 255 },
  trasparente: { r: 0, g: 0, b: 0, a: 0 },
};

const NOMI_COLORI_CANONICI: readonly string[] = [
  "bianco",
  "nero",
  "rosso",
  "verde",
  "blu",
  "giallo",
  "arancione",
  "viola",
  "rosa",
  "azzurro",
  "ciano",
  "magenta",
  "grigio",
  "grigioChiaro",
  "grigioScuro",
  "marrone",
  "oro",
  "argento",
  "trasparente",
];

function esigiCanaleColore(
  val: ValoreCalvino,
  nomeFunzione: string,
  posizione: number,
  ctx: ContestoChiamataNativa,
): number {
  if (val.genere !== "numero" || !eNumeroFinito(val.valore)) {
    ctx.lanciaErrore(
      "GRA004",
      `La funzione '${nomeFunzione}' attende un numero (0–255) come argomento ${posizione}, ma ha ricevuto '${tipoDiValore(val)}'.`,
      `Passa valori numerici tra 0 e 255 oppure un nome colore italiano (es. ${nomeFunzione}("rosso")).`,
    );
  }
  if (val.valore < 0 || val.valore > 255) {
    ctx.lanciaErrore(
      "GRA004",
      `Il valore colore ${val.valore} passato a '${nomeFunzione}' è fuori dall'intervallo valido (0–255).`,
      "Usa valori numerici compresi tra 0 e 255 per grigio, rosso, verde, blu e trasparenza.",
    );
  }
  return val.valore;
}

function decodificaEsadecimale(testo: string): ColoreCalvino | null {
  const breve = /^#([0-9a-fA-F]{3})$/.exec(testo);
  if (breve) {
    const [r, g, b] = breve[1].split("").map((c) => Number.parseInt(c + c, 16));
    return { r, g, b, a: 255 };
  }

  const completo = /^#([0-9a-fA-F]{6})$/.exec(testo);
  if (completo) {
    const h = completo[1];
    return {
      r: Number.parseInt(h.slice(0, 2), 16),
      g: Number.parseInt(h.slice(2, 4), 16),
      b: Number.parseInt(h.slice(4, 6), 16),
      a: 255,
    };
  }

  return null;
}

export function risolviColore(
  argomenti: readonly ValoreCalvino[],
  nomeFunzione: string,
  ctx: ContestoChiamataNativa,
): ColoreCalvino {
  if (argomenti.length === 0 || argomenti.length > 4) {
    ctx.lanciaErrore(
      "GRA004",
      `'${nomeFunzione}' richiede da 1 a 4 argomenti per il colore, ma ne hai passati ${argomenti.length}.`,
      `Usa un nome colore (es. ${nomeFunzione}("blu")), un grigio (0–255) oppure tre valori RGB (es. ${nomeFunzione}(255, 120, 0)).`,
    );
  }

  const primo = argomenti[0];
  if (primo.genere === "testo") {
    if (argomenti.length > 2) {
      ctx.lanciaErrore(
        "GRA004",
        `Con un colore scritto come testo, '${nomeFunzione}' accetta 1 argomento (o 2 con la trasparenza), non ${argomenti.length}.`,
        `Scrivi ad esempio ${nomeFunzione}("rosso") oppure ${nomeFunzione}("rosso", 150).`,
      );
    }

    const pulito = primo.valore.trim();
    const trasparenza =
      argomenti.length === 2
        ? esigiCanaleColore(argomenti[1], nomeFunzione, 2, ctx)
        : undefined;

    if (pulito.startsWith("#")) {
      const hex = decodificaEsadecimale(pulito);
      if (!hex) {
        ctx.lanciaErrore(
          "GRA003",
          `Il codice colore esadecimale '${pulito}' non è valido.`,
          "Usa un codice a 3 o 6 cifre esadecimali (es. \"#ff0000\" o \"#f00\") oppure un nome colore italiano come \"rosso\".",
        );
      }
      return trasparenza !== undefined ? { ...hex, a: trasparenza } : hex;
    }

    const chiave = pulito.toLowerCase();
    const trovato = COLORI_ITALIANI[chiave];
    if (!trovato) {
      const simile = suggerisciSimile(pulito, NOMI_COLORI_CANONICI);
      const parteSimile = simile ? ` Forse intendevi '${simile}'?` : "";
      ctx.lanciaErrore(
        "GRA003",
        `Il colore '${pulito}' non è riconosciuto.${parteSimile}`,
        "Usa un nome colore italiano (es. \"rosso\", \"blu\", \"verde\", \"giallo\", \"bianco\", \"nero\"), un codice \"#RRGGBB\" oppure valori RGB 0–255.",
      );
    }

    return trasparenza !== undefined ? { ...trovato, a: trasparenza } : trovato;
  }

  if (argomenti.length === 1) {
    const g = esigiCanaleColore(argomenti[0], nomeFunzione, 1, ctx);
    return { r: g, g, b: g, a: 255 };
  }

  if (argomenti.length === 2) {
    const g = esigiCanaleColore(argomenti[0], nomeFunzione, 1, ctx);
    const a = esigiCanaleColore(argomenti[1], nomeFunzione, 2, ctx);
    return { r: g, g, b: g, a };
  }

  const r = esigiCanaleColore(argomenti[0], nomeFunzione, 1, ctx);
  const g = esigiCanaleColore(argomenti[1], nomeFunzione, 2, ctx);
  const b = esigiCanaleColore(argomenti[2], nomeFunzione, 3, ctx);
  const a =
    argomenti.length === 4
      ? esigiCanaleColore(argomenti[3], nomeFunzione, 4, ctx)
      : 255;

  return { r, g, b, a };
}
