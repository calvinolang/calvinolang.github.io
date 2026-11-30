import {
  erroreCarattereSconosciuto,
  erroreCommentoNonChiuso,
  erroreNumeroNonValido,
  erroreTestoNonChiuso,
} from "../diagnostica/catalogo.js";
import type { Diagnostica, IntervalloSorgente } from "../diagnostica/tipi.js";
import {
  PAROLE_CHIAVE,
  PAROLE_VIETATE_OOP,
  type TipoToken,
  type Token,
} from "./token.js";

export interface RisultatoLessico {
  readonly token: readonly Token[];
  readonly errori: readonly Diagnostica[];
}

const REGEX_INIZIO_ID = /[\p{ID_Start}_]/u;
const REGEX_CORPO_ID = /[\p{ID_Continue}_]/u;

function eCifra(ch: string | undefined): boolean {
  return ch !== undefined && ch >= "0" && ch <= "9";
}

function eInizioIdentificatore(ch: string | undefined): boolean {
  return ch !== undefined && REGEX_INIZIO_ID.test(ch);
}

function eCorpoIdentificatore(ch: string | undefined): boolean {
  return ch !== undefined && REGEX_CORPO_ID.test(ch);
}

export function analizzaLessico(
  sorgente: string,
  origine = "programma.calvino",
): RisultatoLessico {
  const token: Token[] = [];
  const errori: Diagnostica[] = [];

  let offset = 0;
  let riga = 1;
  let colonna = 1;
  let vistoACapo = false;

  // Stack di profondità delle graffe aperte all'interno di interpolazioni `${ ... }`
  const stackTemplate: number[] = [];

  function creaIntervallo(
    r: number,
    c: number,
    off: number,
    lun: number,
  ): IntervalloSorgente {
    return {
      riga: r,
      colonna: c,
      offset: off,
      lunghezza: Math.max(1, lun),
      origine,
    };
  }

  function aggiungiToken(
    tipo: TipoToken,
    lessema: string,
    valore: number | string | boolean | null | undefined,
    r: number,
    c: number,
    off: number,
    lun: number,
  ): void {
    token.push({
      tipo,
      lessema,
      valore,
      intervallo: creaIntervallo(r, c, off, lun),
      precedutoDaACapo: vistoACapo,
    });
    vistoACapo = false;
  }

  function corrente(): string | undefined {
    return sorgente[offset];
  }

  function prossimo(delta = 1): string | undefined {
    return sorgente[offset + delta];
  }

  function avanza(): string {
    const ch = sorgente[offset++];
    if (ch === "\n") {
      riga++;
      colonna = 1;
    } else {
      colonna++;
    }
    return ch;
  }

  function leggiEscape(ch: string): string {
    switch (ch) {
      case "n":
        return "\n";
      case "t":
        return "\t";
      case "r":
        return "\r";
      case "\\":
        return "\\";
      case '"':
        return '"';
      case "'":
        return "'";
      case "`":
        return "`";
      case "$":
        return "$";
      default:
        return ch;
    }
  }

  function scansionaStringa(delimitatore: '"' | "'"): void {
    const rInizio = riga;
    const cInizio = colonna;
    const offInizio = offset;
    avanza(); // consuma apertura

    let valore = "";
    while (offset < sorgente.length) {
      const ch = corrente()!;
      if (ch === delimitatore) {
        avanza();
        const lessema = sorgente.slice(offInizio, offset);
        aggiungiToken("Testo", lessema, valore, rInizio, cInizio, offInizio, offset - offInizio);
        return;
      }
      if (ch === "\n" || ch === "\r") {
        errori.push(
          erroreTestoNonChiuso(
            delimitatore,
            creaIntervallo(rInizio, cInizio, offInizio, Math.max(1, offset - offInizio)),
            sorgente,
          ),
        );
        return;
      }
      if (ch === "\\") {
        avanza();
        if (offset < sorgente.length) {
          valore += leggiEscape(avanza());
        }
        continue;
      }
      valore += avanza();
    }

    errori.push(
      erroreTestoNonChiuso(
        delimitatore,
        creaIntervallo(rInizio, cInizio, offInizio, Math.max(1, offset - offInizio)),
        sorgente,
      ),
    );
  }

  function scansionaSegmentoTemplate(eContinuazione: boolean): void {
    const rInizio = riga;
    const cInizio = colonna;
    const offInizio = offset;

    if (!eContinuazione) {
      avanza(); // consuma apertura `
    }

    let valore = "";
    while (offset < sorgente.length) {
      const ch = corrente()!;
      if (ch === "`") {
        avanza();
        const lessema = sorgente.slice(offInizio, offset);
        const tipo: TipoToken = eContinuazione ? "TemplateFine" : "TemplateSemplice";
        aggiungiToken(tipo, lessema, valore, rInizio, cInizio, offInizio, offset - offInizio);
        return;
      }
      if (ch === "$" && prossimo() === "{") {
        avanza(); // $
        avanza(); // {
        const lessema = sorgente.slice(offInizio, offset);
        const tipo: TipoToken = eContinuazione ? "TemplateMezzo" : "TemplateInizio";
        aggiungiToken(tipo, lessema, valore, rInizio, cInizio, offInizio, offset - offInizio);
        stackTemplate.push(0);
        return;
      }
      if (ch === "\\") {
        avanza();
        if (offset < sorgente.length) {
          valore += leggiEscape(avanza());
        }
        continue;
      }
      valore += avanza();
    }

    errori.push(
      erroreTestoNonChiuso(
        "`",
        creaIntervallo(rInizio, cInizio, offInizio, 1),
        sorgente,
      ),
    );
  }

  function scansionaNumero(): void {
    const rInizio = riga;
    const cInizio = colonna;
    const offInizio = offset;

    while (eCifra(corrente())) {
      avanza();
    }

    if (corrente() === "." && eCifra(prossimo())) {
      avanza(); // .
      while (eCifra(corrente())) {
        avanza();
      }
    }

    const lessema = sorgente.slice(offInizio, offset);
    const num = Number(lessema);
    if (!Number.isFinite(num)) {
      errori.push(
        erroreNumeroNonValido(
          lessema,
          creaIntervallo(rInizio, cInizio, offInizio, lessema.length),
          sorgente,
        ),
      );
      return;
    }

    aggiungiToken("Numero", lessema, num, rInizio, cInizio, offInizio, lessema.length);
  }

  function scansionaIdentificatore(): void {
    const rInizio = riga;
    const cInizio = colonna;
    const offInizio = offset;

    avanza();
    while (eCorpoIdentificatore(corrente())) {
      avanza();
    }

    const lessema = sorgente.slice(offInizio, offset);

    if (PAROLE_VIETATE_OOP.has(lessema)) {
      aggiungiToken(
        "ParolaVietataOOP",
        lessema,
        undefined,
        rInizio,
        cInizio,
        offInizio,
        lessema.length,
      );
      return;
    }

    const parolaChiave = PAROLE_CHIAVE.get(lessema);
    if (parolaChiave) {
      let valore: boolean | null | undefined = undefined;
      if (parolaChiave === "Vero") valore = true;
      else if (parolaChiave === "Falso") valore = false;
      else if (parolaChiave === "Nullo") valore = null;
      aggiungiToken(parolaChiave, lessema, valore, rInizio, cInizio, offInizio, lessema.length);
      return;
    }

    aggiungiToken("Identificatore", lessema, undefined, rInizio, cInizio, offInizio, lessema.length);
  }

  while (offset < sorgente.length) {
    const ch = corrente()!;

    // Spazi bianchi
    if (ch === " " || ch === "\t" || ch === "\r") {
      avanza();
      continue;
    }
    if (ch === "\n") {
      avanza();
      vistoACapo = true;
      continue;
    }

    // Commenti
    if (ch === "/" && prossimo() === "/") {
      avanza();
      avanza();
      while (offset < sorgente.length && corrente() !== "\n") {
        avanza();
      }
      continue;
    }
    if (ch === "/" && prossimo() === "*") {
      const rInizio = riga;
      const cInizio = colonna;
      const offInizio = offset;
      avanza();
      avanza();
      let chiuso = false;
      while (offset < sorgente.length) {
        if (corrente() === "*" && prossimo() === "/") {
          avanza();
          avanza();
          chiuso = true;
          break;
        }
        if (corrente() === "\n") {
          vistoACapo = true;
        }
        avanza();
      }
      if (!chiuso) {
        errori.push(
          erroreCommentoNonChiuso(creaIntervallo(rInizio, cInizio, offInizio, 2), sorgente),
        );
      }
      continue;
    }

    // Stringhe e template
    if (ch === '"' || ch === "'") {
      scansionaStringa(ch);
      continue;
    }
    if (ch === "`") {
      scansionaSegmentoTemplate(false);
      continue;
    }

    // Numeri
    if (eCifra(ch)) {
      scansionaNumero();
      continue;
    }

    // Identificatori e parole chiave (inclusi accenti italiani)
    if (eInizioIdentificatore(ch)) {
      scansionaIdentificatore();
      continue;
    }

    const rInizio = riga;
    const cInizio = colonna;
    const offInizio = offset;

    // Gestione graffe e chiusura interpolazioni `${ ... }`
    if (ch === "{") {
      avanza();
      if (stackTemplate.length > 0) {
        stackTemplate[stackTemplate.length - 1]++;
      }
      aggiungiToken("GraffaAperta", "{", undefined, rInizio, cInizio, offInizio, 1);
      continue;
    }
    if (ch === "}") {
      if (stackTemplate.length > 0) {
        const profondita = stackTemplate[stackTemplate.length - 1];
        if (profondita === 0) {
          stackTemplate.pop();
          avanza(); // consuma } che chiude ${ ... }
          scansionaSegmentoTemplate(true);
          continue;
        }
        stackTemplate[stackTemplate.length - 1] = profondita - 1;
      }
      avanza();
      aggiungiToken("GraffaChiusa", "}", undefined, rInizio, cInizio, offInizio, 1);
      continue;
    }

    // Operatori multi-carattere e singoli
    switch (ch) {
      case "(":
        avanza();
        aggiungiToken("TondaAperta", "(", undefined, rInizio, cInizio, offInizio, 1);
        continue;
      case ")":
        avanza();
        aggiungiToken("TondaChiusa", ")", undefined, rInizio, cInizio, offInizio, 1);
        continue;
      case "[":
        avanza();
        aggiungiToken("QuadraAperta", "[", undefined, rInizio, cInizio, offInizio, 1);
        continue;
      case "]":
        avanza();
        aggiungiToken("QuadraChiusa", "]", undefined, rInizio, cInizio, offInizio, 1);
        continue;
      case ",":
        avanza();
        aggiungiToken("Virgola", ",", undefined, rInizio, cInizio, offInizio, 1);
        continue;
      case ".":
        avanza();
        aggiungiToken("Punto", ".", undefined, rInizio, cInizio, offInizio, 1);
        continue;
      case ":":
        avanza();
        aggiungiToken("DuePunti", ":", undefined, rInizio, cInizio, offInizio, 1);
        continue;
      case ";":
        avanza();
        aggiungiToken("PuntoEVirgola", ";", undefined, rInizio, cInizio, offInizio, 1);
        continue;
      case "?":
        avanza();
        aggiungiToken("Interrogativo", "?", undefined, rInizio, cInizio, offInizio, 1);
        continue;
      case "%":
        avanza();
        aggiungiToken("Percento", "%", undefined, rInizio, cInizio, offInizio, 1);
        continue;
      case "+":
        avanza();
        if (corrente() === "=") {
          avanza();
          aggiungiToken("PiuUguale", "+=", undefined, rInizio, cInizio, offInizio, 2);
        } else {
          aggiungiToken("Piu", "+", undefined, rInizio, cInizio, offInizio, 1);
        }
        continue;
      case "-":
        avanza();
        if (corrente() === "=") {
          avanza();
          aggiungiToken("MenoUguale", "-=", undefined, rInizio, cInizio, offInizio, 2);
        } else {
          aggiungiToken("Meno", "-", undefined, rInizio, cInizio, offInizio, 1);
        }
        continue;
      case "*":
        avanza();
        if (corrente() === "*") {
          avanza();
          aggiungiToken("Potenza", "**", undefined, rInizio, cInizio, offInizio, 2);
        } else if (corrente() === "=") {
          avanza();
          aggiungiToken("AsteriscoUguale", "*=", undefined, rInizio, cInizio, offInizio, 2);
        } else {
          aggiungiToken("Asterisco", "*", undefined, rInizio, cInizio, offInizio, 1);
        }
        continue;
      case "/":
        avanza();
        if (corrente() === "=") {
          avanza();
          aggiungiToken("BarraUguale", "/=", undefined, rInizio, cInizio, offInizio, 2);
        } else {
          aggiungiToken("Barra", "/", undefined, rInizio, cInizio, offInizio, 1);
        }
        continue;
      case "=":
        avanza();
        if (corrente() === "=" && prossimo() === "=") {
          avanza();
          avanza();
          aggiungiToken("UguaglianzaStrettaJS", "===", undefined, rInizio, cInizio, offInizio, 3);
        } else if (corrente() === "=") {
          avanza();
          aggiungiToken("UgualeUguale", "==", undefined, rInizio, cInizio, offInizio, 2);
        } else if (corrente() === ">") {
          avanza();
          aggiungiToken("Freccia", "=>", undefined, rInizio, cInizio, offInizio, 2);
        } else {
          aggiungiToken("Uguale", "=", undefined, rInizio, cInizio, offInizio, 1);
        }
        continue;
      case "!":
        avanza();
        if (corrente() === "=" && prossimo() === "=") {
          avanza();
          avanza();
          aggiungiToken("UguaglianzaStrettaJS", "!==", undefined, rInizio, cInizio, offInizio, 3);
        } else if (corrente() === "=") {
          avanza();
          aggiungiToken("Diverso", "!=", undefined, rInizio, cInizio, offInizio, 2);
        } else {
          aggiungiToken("OperatoreLogicoJS", "!", undefined, rInizio, cInizio, offInizio, 1);
        }
        continue;
      case "<":
        avanza();
        if (corrente() === "=") {
          avanza();
          aggiungiToken("MinoreUguale", "<=", undefined, rInizio, cInizio, offInizio, 2);
        } else {
          aggiungiToken("Minore", "<", undefined, rInizio, cInizio, offInizio, 1);
        }
        continue;
      case ">":
        avanza();
        if (corrente() === "=") {
          avanza();
          aggiungiToken("MaggioreUguale", ">=", undefined, rInizio, cInizio, offInizio, 2);
        } else {
          aggiungiToken("Maggiore", ">", undefined, rInizio, cInizio, offInizio, 1);
        }
        continue;
      case "&":
        if (prossimo() === "&") {
          avanza();
          avanza();
          aggiungiToken("OperatoreLogicoJS", "&&", undefined, rInizio, cInizio, offInizio, 2);
          continue;
        }
        avanza();
        errori.push(
          erroreCarattereSconosciuto("&", creaIntervallo(rInizio, cInizio, offInizio, 1), sorgente),
        );
        continue;
      case "|":
        avanza();
        if (corrente() === "|") {
          avanza();
          aggiungiToken("OperatoreLogicoJS", "||", undefined, rInizio, cInizio, offInizio, 2);
        } else {
          aggiungiToken("BarraVerticale", "|", undefined, rInizio, cInizio, offInizio, 1);
        }
        continue;
      default:
        avanza();
        errori.push(
          erroreCarattereSconosciuto(ch, creaIntervallo(rInizio, cInizio, offInizio, 1), sorgente),
        );
        continue;
    }
  }

  aggiungiToken("FineFile", "", undefined, riga, colonna, offset, 1);

  return { token, errori };
}
