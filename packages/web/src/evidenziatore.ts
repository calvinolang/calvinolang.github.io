export type TipoEvidenziazione =
  | "testo"
  | "commento"
  | "stringa"
  | "interpolazione"
  | "numero"
  | "dichiarazione"
  | "controllo"
  | "operatoreLogico"
  | "costanteLinguaggio"
  | "tipo"
  | "libreria"
  | "funzioneGlobale"
  | "funzione"
  | "operatore";

export interface SegmentoEvidenziato {
  readonly tipo: TipoEvidenziazione;
  readonly testo: string;
}

const PAROLE_DICHIARAZIONE = new Set([
  "costante",
  "variabile",
  "funzione",
  "tipo",
]);

const PAROLE_CONTROLLO = new Set([
  "se",
  "altrimenti",
  "mentre",
  "per",
  "di",
  "in",
  "ritorna",
  "interrompi",
  "continua",
  "scegli",
  "caso",
  "predefinito",
  "prova",
  "cattura",
  "infine",
  "lancia",
  "tipoDi",
]);

const OPERATORI_LOGICI = new Set(["e", "o", "non"]);

const COSTANTI_LINGUAGGIO = new Set(["vero", "falso", "nullo"]);

const TIPI_CALVINO = new Set([
  "numero",
  "testo",
  "booleano",
  "vuoto",
  "qualsiasi",
  "Lista",
  "Agente",
  "Cella",
]);

const LIBRERIE_CALVINO = new Set(["Matematica", "Grafica", "Agenti"]);

const FUNZIONI_GLOBALI = new Set([
  "stampa",
  "inTesto",
  "inNumero",
  "inBooleano",
  "intervallo",
  "chiavi",
  "valori",
]);

const OPERATORI_DOPPI = new Set([
  "=>",
  "==",
  "!=",
  "<=",
  ">=",
  "+=",
  "-=",
  "*=",
  "/=",
  "**",
]);

const OPERATORI_SINGOLI = new Set([
  "+",
  "-",
  "*",
  "/",
  "%",
  "=",
  "<",
  ">",
  "?",
  "|",
]);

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

function classificaParola(
  parola: string,
  precedutoDaPunto: boolean,
  seguitoDaTonda: boolean,
): TipoEvidenziazione {
  if (!precedutoDaPunto) {
    if (PAROLE_DICHIARAZIONE.has(parola)) return "dichiarazione";
    if (PAROLE_CONTROLLO.has(parola)) return "controllo";
    if (OPERATORI_LOGICI.has(parola)) return "operatoreLogico";
    if (COSTANTI_LINGUAGGIO.has(parola)) return "costanteLinguaggio";
    if (TIPI_CALVINO.has(parola)) return "tipo";
    if (LIBRERIE_CALVINO.has(parola)) return "libreria";
    if (FUNZIONI_GLOBALI.has(parola)) return "funzioneGlobale";
  }

  if (seguitoDaTonda) {
    return "funzione";
  }

  return "testo";
}

export function tokenizzaCalvino(sorgente: string): readonly SegmentoEvidenziato[] {
  const segmenti: SegmentoEvidenziato[] = [];
  const stackTemplate: number[] = [];

  const aggiungi = (tipo: TipoEvidenziazione, testo: string): void => {
    if (testo.length === 0) return;
    const ultimo = segmenti[segmenti.length - 1];
    if (ultimo && ultimo.tipo === tipo) {
      segmenti[segmenti.length - 1] = { tipo, testo: ultimo.testo + testo };
    } else {
      segmenti.push({ tipo, testo });
    }
  };

  let i = 0;
  const n = sorgente.length;
  let ultimoNonSpazio = "";

  const scansionaTemplate = (continuaDopoGraffa: boolean): void => {
    const inizio = i;
    if (!continuaDopoGraffa) {
      i += 1; // consuma `
    }
    while (i < n) {
      const ch = sorgente[i];
      if (ch === "\\") {
        i += i + 1 < n ? 2 : 1;
        continue;
      }
      if (ch === "`") {
        i += 1;
        aggiungi("stringa", sorgente.slice(inizio, i));
        ultimoNonSpazio = "`";
        return;
      }
      if (ch === "$" && sorgente[i + 1] === "{") {
        aggiungi("stringa", sorgente.slice(inizio, i));
        aggiungi("interpolazione", "${");
        i += 2;
        stackTemplate.push(0);
        ultimoNonSpazio = "{";
        return;
      }
      i += 1;
    }
    aggiungi("stringa", sorgente.slice(inizio, i));
    ultimoNonSpazio = "`";
  };

  while (i < n) {
    const ch = sorgente[i];
    const prox = sorgente[i + 1];

    // Spazi bianchi e a capo
    if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n") {
      const inizio = i;
      while (
        i < n &&
        (sorgente[i] === " " ||
          sorgente[i] === "\t" ||
          sorgente[i] === "\r" ||
          sorgente[i] === "\n")
      ) {
        i += 1;
      }
      aggiungi("testo", sorgente.slice(inizio, i));
      continue;
    }

    // Commento su singola riga // ...
    if (ch === "/" && prox === "/") {
      const inizio = i;
      i += 2;
      while (i < n && sorgente[i] !== "\n") {
        i += 1;
      }
      aggiungi("commento", sorgente.slice(inizio, i));
      continue;
    }

    // Commento a blocco /* ... */
    if (ch === "/" && prox === "*") {
      const inizio = i;
      i += 2;
      while (i < n) {
        if (sorgente[i] === "*" && sorgente[i + 1] === "/") {
          i += 2;
          break;
        }
        i += 1;
      }
      aggiungi("commento", sorgente.slice(inizio, i));
      continue;
    }

    // Stringhe tra virgolette doppie o singole
    if (ch === '"' || ch === "'") {
      const delim = ch;
      const inizio = i;
      i += 1;
      while (i < n) {
        const c = sorgente[i];
        if (c === "\\") {
          i += i + 1 < n ? 2 : 1;
          continue;
        }
        if (c === delim) {
          i += 1;
          break;
        }
        if (c === "\n") {
          break;
        }
        i += 1;
      }
      aggiungi("stringa", sorgente.slice(inizio, i));
      ultimoNonSpazio = delim;
      continue;
    }

    // Template string con backtick `...${...}...`
    if (ch === "`") {
      scansionaTemplate(false);
      continue;
    }

    // Numeri (interi e decimali)
    if (eCifra(ch)) {
      const inizio = i;
      while (eCifra(sorgente[i])) {
        i += 1;
      }
      if (sorgente[i] === "." && eCifra(sorgente[i + 1])) {
        i += 1;
        while (eCifra(sorgente[i])) {
          i += 1;
        }
      }
      aggiungi("numero", sorgente.slice(inizio, i));
      ultimoNonSpazio = "0";
      continue;
    }

    // Parole chiave, tipi, librerie, identificatori (inclusi accenti italiani)
    if (eInizioIdentificatore(ch)) {
      const inizio = i;
      i += 1;
      while (eCorpoIdentificatore(sorgente[i])) {
        i += 1;
      }
      const parola = sorgente.slice(inizio, i);
      let j = i;
      while (j < n && (sorgente[j] === " " || sorgente[j] === "\t")) {
        j += 1;
      }
      const seguitoDaTonda = sorgente[j] === "(";
      const precedutoDaPunto = ultimoNonSpazio === ".";
      const tipo = classificaParola(parola, precedutoDaPunto, seguitoDaTonda);
      aggiungi(tipo, parola);
      ultimoNonSpazio = parola;
      continue;
    }

    // Graffe (tracciando eventuale chiusura di interpolazione `${ ... }`)
    if (ch === "{") {
      if (stackTemplate.length > 0) {
        stackTemplate[stackTemplate.length - 1] += 1;
      }
      aggiungi("testo", "{");
      ultimoNonSpazio = "{";
      i += 1;
      continue;
    }

    if (ch === "}") {
      if (stackTemplate.length > 0) {
        const profondita = stackTemplate[stackTemplate.length - 1];
        if (profondita === 0) {
          stackTemplate.pop();
          aggiungi("interpolazione", "}");
          i += 1;
          scansionaTemplate(true);
          continue;
        }
        stackTemplate[stackTemplate.length - 1] = profondita - 1;
      }
      aggiungi("testo", "}");
      ultimoNonSpazio = "}";
      i += 1;
      continue;
    }

    // Operatori a due caratteri
    const coppia = prox !== undefined ? ch + prox : "";
    if (OPERATORI_DOPPI.has(coppia)) {
      aggiungi("operatore", coppia);
      ultimoNonSpazio = coppia;
      i += 2;
      continue;
    }

    // Operatori a singolo carattere
    if (OPERATORI_SINGOLI.has(ch)) {
      aggiungi("operatore", ch);
      ultimoNonSpazio = ch;
      i += 1;
      continue;
    }

    // Punteggiatura e altri caratteri
    aggiungi("testo", ch);
    ultimoNonSpazio = ch;
    i += 1;
  }

  return segmenti;
}

export function renderizzaCodiceEvidenziato(
  sorgente: string,
  contenitore: HTMLElement,
  doc: Document,
): void {
  const segmenti = tokenizzaCalvino(sorgente);
  const frammento = doc.createDocumentFragment();

  for (const seg of segmenti) {
    if (seg.tipo === "testo") {
      frammento.appendChild(doc.createTextNode(seg.testo));
    } else {
      const span = doc.createElement("span");
      span.className = `calvino-tok calvino-tok-${seg.tipo}`;
      span.textContent = seg.testo;
      frammento.appendChild(span);
    }
  }

  // Garantisce che un'ultima riga vuota dopo '\n' mantenga la stessa altezza nel <pre> sovrapposto
  if (sorgente.length === 0 || sorgente.endsWith("\n")) {
    frammento.appendChild(doc.createTextNode(" "));
  }

  contenitore.textContent = "";
  contenitore.appendChild(frammento);
}
