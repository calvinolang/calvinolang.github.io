import {
  trovaVoceAssistenza,
  type SpazioNomiAssistenza,
} from "./catalogoAssistenza.js";

export interface SchedaHover {
  readonly titolo: string;
  readonly contenutoMarkdown: string;
}

function eCarattereIdentificatore(ch: string | undefined): boolean {
  return Boolean(ch && /[A-Za-z0-9_À-ÖØ-öø-ÿ]/.test(ch));
}

function estraiParolaEContesto(
  riga: string,
  colonna: number,
): { parola: string; spazioNomi?: SpazioNomiAssistenza } | null {
  if (riga.length === 0) return null;
  const col = Math.min(Math.max(0, colonna), riga.length - 1);

  // Ignora commenti di riga //
  const indiceCommento = riga.indexOf("//");
  if (indiceCommento !== -1 && col >= indiceCommento) {
    return null;
  }

  let inizio = col;
  if (!eCarattereIdentificatore(riga[inizio])) {
    if (inizio > 0 && eCarattereIdentificatore(riga[inizio - 1])) {
      inizio -= 1;
    } else {
      return null;
    }
  }

  while (inizio > 0 && eCarattereIdentificatore(riga[inizio - 1])) {
    inizio -= 1;
  }
  let fine = inizio;
  while (fine < riga.length && eCarattereIdentificatore(riga[fine])) {
    fine += 1;
  }

  const parola = riga.slice(inizio, fine);
  if (parola.length === 0) return null;

  // Controlla se preceduto da Matematica., Grafica. o Agenti.
  const prima = riga.slice(0, inizio);
  const matchSpazio = /\b(Matematica|Grafica|Agenti)\.\s*$/.exec(prima);
  if (matchSpazio) {
    return {
      parola,
      spazioNomi: matchSpazio[1] as SpazioNomiAssistenza,
    };
  }

  return { parola };
}

export function calcolaHover(
  testo: string,
  rigaZeroBased: number,
  colonnaZeroBased: number,
): SchedaHover | null {
  const righe = testo.replace(/\r\n/g, "\n").split("\n");
  const riga = righe[rigaZeroBased];
  if (riga === undefined) return null;

  const estratto = estraiParolaEContesto(riga, colonnaZeroBased);
  if (!estratto) return null;

  const voce = trovaVoceAssistenza(estratto.parola, estratto.spazioNomi);
  if (!voce) return null;

  const contenutoMarkdown = [
    "```calvino",
    voce.firma,
    "```",
    "",
    voce.descrizione,
  ].join("\n");

  return {
    titolo: voce.firma,
    contenutoMarkdown,
  };
}
