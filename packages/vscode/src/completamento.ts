import { COLORI_ITALIANI } from "@calvino/nucleo";
import {
  VOCI_GENERALI,
  ottieniMembriSpazioNomi,
  type SpazioNomiAssistenza,
  type VoceAssistenza,
} from "./catalogoAssistenza.js";

const VOCI_COLORI: readonly VoceAssistenza[] = Object.keys(COLORI_ITALIANI).map((colore) => ({
  nome: colore,
  tipo: "colore",
  firma: `"${colore}"`,
  descrizione: `Colore italiano predefinito (${colore}).`,
}));

function eDentroCommento(testo: string, rigaTarget: number, colTarget: number): boolean {
  const righe = testo.replace(/\r\n/g, "\n").split("\n");
  let inBlocco = false;

  for (let r = 0; r <= Math.min(rigaTarget, righe.length - 1); r += 1) {
    const riga = righe[r] ?? "";
    const limite = r === rigaTarget ? Math.min(colTarget, riga.length) : riga.length;
    let inStringa: '"' | "'" | null = null;

    for (let i = 0; i < limite; i += 1) {
      const ch = riga[i];
      const prox = riga[i + 1];

      if (inBlocco) {
        if (ch === "*" && prox === "/") {
          inBlocco = false;
          i += 1;
        }
        continue;
      }

      if (inStringa) {
        if (ch === "\\") {
          i += 1;
        } else if (ch === inStringa) {
          inStringa = null;
        }
        continue;
      }

      if (ch === '"' || ch === "'") {
        inStringa = ch;
        continue;
      }

      if (ch === "/" && prox === "/") {
        if (r === rigaTarget) {
          return true;
        }
        break;
      }

      if (ch === "/" && prox === "*") {
        inBlocco = true;
        i += 1;
      }
    }
  }

  return inBlocco;
}

function riconosciSpazioNomi(nome: string): SpazioNomiAssistenza | null {
  if (nome === "Matematica" || nome === "Grafica" || nome === "Agenti") {
    return nome;
  }
  return null;
}

export function calcolaCompletamenti(
  testo: string,
  rigaZeroBased: number,
  colonnaZeroBased: number,
): readonly VoceAssistenza[] {
  if (eDentroCommento(testo, rigaZeroBased, colonnaZeroBased)) {
    return [];
  }

  const righe = testo.replace(/\r\n/g, "\n").split("\n");
  const riga = righe[rigaZeroBased] ?? "";
  const prefisso = riga.slice(0, Math.min(Math.max(0, colonnaZeroBased), riga.length));

  // Suggerimento colori italiani dentro stringhe di colore
  if (
    /(?:Grafica\.(?:sfondo|riempimento|contorno)|\.impostaColore)\(\s*["'][A-Za-zÀ-ÖØ-öø-ÿ]*$/.test(
      prefisso,
    ) ||
    /sfondo\s*:\s*["'][A-Za-zÀ-ÖØ-öø-ÿ]*$/.test(prefisso)
  ) {
    return VOCI_COLORI;
  }

  // Completamento membri dopo Matematica., Grafica. o Agenti.
  const matchMembro = /\b(Matematica|Grafica|Agenti)\.\s*([A-Za-z0-9_À-ÖØ-öø-ÿ]*)$/.exec(
    prefisso,
  );
  if (matchMembro) {
    const spazio = riconosciSpazioNomi(matchMembro[1]);
    if (spazio) {
      const filtro = matchMembro[2].toLowerCase();
      const membri = ottieniMembriSpazioNomi(spazio);
      return filtro.length === 0
        ? membri
        : membri.filter((m) => m.nome.toLowerCase().startsWith(filtro));
    }
  }

  // Se il cursore è dentro una stringa generica non proporre parole chiave
  let inStringa: '"' | "'" | null = null;
  for (let i = 0; i < prefisso.length; i += 1) {
    const ch = prefisso[i];
    if (inStringa) {
      if (ch === "\\") {
        i += 1;
      } else if (ch === inStringa) {
        inStringa = null;
      }
    } else if (ch === '"' || ch === "'") {
      inStringa = ch;
    }
  }
  if (inStringa !== null) {
    return [];
  }

  const matchParola = /([A-Za-z_À-ÖØ-öø-ÿ][A-Za-z0-9_À-ÖØ-öø-ÿ]*)$/.exec(prefisso);
  if (!matchParola) {
    return VOCI_GENERALI;
  }

  const filtro = matchParola[1].toLowerCase();
  const filtrate = VOCI_GENERALI.filter((v) => v.nome.toLowerCase().startsWith(filtro));
  return filtrate.length > 0 ? filtrate : VOCI_GENERALI;
}
