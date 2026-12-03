import { creaDiagnostica } from "./formattatore.js";
import type { Diagnostica, IntervalloSorgente } from "./tipi.js";

// --- Errori Lessicali (LES* -> "Errore lessicale") ---

export function erroreTestoNonChiuso(
  delimitatore: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "LES001",
    categoria: "Errore lessicale",
    intervallo,
    sorgente,
    messaggio: `Questo testo aperto con ${delimitatore} non è stato chiuso.`,
    suggerimento: `Aggiungi ${delimitatore} alla fine del testo per chiuderlo.`,
  });
}

export function erroreCommentoNonChiuso(
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "LES002",
    categoria: "Errore lessicale",
    intervallo,
    sorgente,
    messaggio: "Questo commento su più righe aperto con /* non è stato chiuso.",
    suggerimento: "Aggiungi */ alla fine del commento.",
  });
}

export function erroreCarattereSconosciuto(
  carattere: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  const suggerimento =
    carattere === "&"
      ? "Per combinare due condizioni che devono essere entrambe vere, in Calvino usa la parola chiave 'e'."
      : `Rimuovi o sostituisci il carattere '${carattere}', oppure racchiudilo tra virgolette se è un testo.`;
  return creaDiagnostica({
    codice: "LES003",
    categoria: "Errore lessicale",
    intervallo,
    sorgente,
    messaggio: `Carattere '${carattere}' non riconosciuto in Calvino.`,
    suggerimento,
  });
}

export function erroreNumeroNonValido(
  lessema: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "LES004",
    categoria: "Errore lessicale",
    intervallo,
    sorgente,
    messaggio: `Il numero '${lessema}' non è scritto in un formato valido.`,
    suggerimento: "Scrivi un numero intero (es. 42) oppure decimale con un solo punto (es. 3.14).",
  });
}

// --- Errori Costrutti OOP Vietati (OOP* -> "Errore di sintassi") ---

export function erroreCostruttoOOP(
  parola: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  switch (parola) {
    case "class":
    case "classe":
      return creaDiagnostica({
        codice: "OOP001",
        categoria: "Errore di sintassi",
        intervallo,
        sorgente,
        messaggio: `Calvino non usa classi ('${parola}').`,
        suggerimento:
          "Usa oggetti semplici { chiave: valore }, funzioni e alias di tipo con 'tipo'.",
      });
    case "this":
    case "questo":
      return creaDiagnostica({
        codice: "OOP002",
        categoria: "Errore di sintassi",
        intervallo,
        sorgente,
        messaggio: `Calvino non usa '${parola}' perché non prevede classi.`,
        suggerimento:
          "Passa l'oggetto come parametro esplicito a una funzione (es. funzione saluta(persona) { ... }).",
      });
    case "new":
    case "nuovo":
      return creaDiagnostica({
        codice: "OOP003",
        categoria: "Errore di sintassi",
        intervallo,
        sorgente,
        messaggio: `Calvino non usa '${parola}' per creare valori.`,
        suggerimento:
          "Crea direttamente un oggetto con { ... } oppure scrivi una funzione che restituisce un nuovo oggetto.",
      });
    default:
      return creaDiagnostica({
        codice: "OOP004",
        categoria: "Errore di sintassi",
        intervallo,
        sorgente,
        messaggio: `Calvino non prevede ereditarietà tra classi ('${parola}').`,
        suggerimento:
          "Componi funzioni e definisci forme di dati con 'tipo Nome = { ... }'.",
      });
  }
}

// --- Errori Sintattici (SIN* -> "Errore di sintassi") ---

export function erroreSintassiGenerico(
  messaggio: string,
  suggerimento: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
  codice = "SIN001",
): Diagnostica {
  return creaDiagnostica({
    codice,
    categoria: "Errore di sintassi",
    intervallo,
    sorgente,
    messaggio,
    suggerimento,
  });
}

export function erroreUguaglianzaStrettaJS(
  lessema: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  const equivalente = lessema === "===" ? "==" : "!=";
  return creaDiagnostica({
    codice: "SIN005",
    categoria: "Errore di sintassi",
    intervallo,
    sorgente,
    messaggio: `In Calvino non si usa '${lessema}': il confronto stretto di valore e tipo si scrive già con '${equivalente}'.`,
    suggerimento: `Sostituisci '${lessema}' con '${equivalente}'.`,
  });
}

export function erroreOperatoreLogicoJS(
  lessema: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  const mappa: Record<string, { italiano: string; esempio: string }> = {
    "&&": { italiano: "e", esempio: "a > 0 e b > 0" },
    "||": { italiano: "o", esempio: "a == 0 o b == 0" },
    "!": { italiano: "non", esempio: "non attivo" },
  };
  const info = mappa[lessema] ?? { italiano: "e / o / non", esempio: "a e non b" };
  return creaDiagnostica({
    codice: "SIN006",
    categoria: "Errore di sintassi",
    intervallo,
    sorgente,
    messaggio: `In Calvino gli operatori logici si scrivono in italiano invece di '${lessema}'.`,
    suggerimento: `Usa '${info.italiano}' al posto di '${lessema}' (es. ${info.esempio}).`,
  });
}

export function erroreCostanteSenzaValore(
  nome: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "SIN007",
    categoria: "Errore di sintassi",
    intervallo,
    sorgente,
    messaggio: `La costante '${nome}' deve avere subito un valore iniziale.`,
    suggerimento: `Assegna un valore iniziale con '=' (es. costante ${nome} = 10) oppure usa 'variabile' con un tipo esplicito.`,
  });
}

export function erroreProvaSenzaCatturaOInfine(
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "SIN008",
    categoria: "Errore di sintassi",
    intervallo,
    sorgente,
    messaggio: "Un blocco 'prova' deve essere seguito da almeno un blocco 'cattura' oppure 'infine'.",
    suggerimento: "Aggiungi 'cattura (errore) { ... }' o 'infine { ... }' subito dopo 'prova { ... }'.",
  });
}

// --- Errori di Tipo e Semantici Statici (TIP* -> "Errore di tipo") ---

export function erroreTipoGenerico(
  codice: string,
  messaggio: string,
  suggerimento: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice,
    categoria: "Errore di tipo",
    intervallo,
    sorgente,
    messaggio,
    suggerimento,
  });
}

export function erroreIdentificatoreNonDichiarato(
  nome: string,
  simile: string | undefined,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  const suggerimento = simile
    ? `Forse intendevi '${simile}'? Altrimenti dichiara '${nome}' con 'costante' o 'variabile' prima di usarla.`
    : `Dichiara '${nome}' con 'costante ${nome} = ...' oppure 'variabile ${nome} = ...' prima di usarla.`;
  return creaDiagnostica({
    codice: "TIP001",
    categoria: "Errore di tipo",
    intervallo,
    sorgente,
    messaggio: `Il nome '${nome}' non è stato dichiarato in questo punto del programma.`,
    suggerimento,
  });
}

export function erroreRiassegnazioneCostante(
  nome: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "TIP002",
    categoria: "Errore di tipo",
    intervallo,
    sorgente,
    messaggio: `Non posso cambiare il valore di '${nome}' perché è stata dichiarata come 'costante'.`,
    suggerimento: `Se il valore deve cambiare nel tempo, dichiarala con 'variabile ${nome} = ...' invece di 'costante'.`,
  });
}

export function erroreRidichiarazione(
  nome: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "TIP003",
    categoria: "Errore di tipo",
    intervallo,
    sorgente,
    messaggio: `Il nome '${nome}' è già stato dichiarato in questo stesso blocco.`,
    suggerimento: `Scegli un nome diverso oppure riassegna '${nome} = ...' se è una 'variabile'.`,
  });
}

export function erroreTipoIncompatibile(
  messaggio: string,
  suggerimento: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
  codice = "TIP004",
): Diagnostica {
  return creaDiagnostica({
    codice,
    categoria: "Errore di tipo",
    intervallo,
    sorgente,
    messaggio,
    suggerimento,
  });
}

export function erroreSommaTestoENumero(
  tipoSinistra: string,
  tipoDestra: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "TIP005",
    categoria: "Errore di tipo",
    intervallo,
    sorgente,
    messaggio: `Non posso usare '+' tra un valore di tipo '${tipoSinistra}' e uno di tipo '${tipoDestra}'.`,
    suggerimento:
      "L'operatore '+' somma solo due numeri oppure unisce due testi. Usa un testo interpolato (`Punteggio: ${n}`), `inTesto(n)` oppure `stampa(\"Punteggio:\", n)`.",
  });
}

export function erroreVariabileSenzaTipoNeValore(
  nome: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "TIP006",
    categoria: "Errore di tipo",
    intervallo,
    sorgente,
    messaggio: `La variabile '${nome}' non ha né un valore iniziale né un'annotazione di tipo.`,
    suggerimento: `Dai un valore iniziale (es. variabile ${nome} = 0) oppure specifica il tipo (es. variabile ${nome}: numero).`,
  });
}

export function erroreVariabileNonInizializzata(
  nome: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "TIP007",
    categoria: "Errore di tipo",
    intervallo,
    sorgente,
    messaggio: `La variabile '${nome}' viene letta prima di aver ricevuto un valore.`,
    suggerimento: `Assegna un valore a '${nome}' (es. ${nome} = ...) prima di usarla.`,
  });
}

export function erroreControlloFuoriContesto(
  parola: "ritorna" | "interrompi" | "continua",
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  const contesto =
    parola === "ritorna"
      ? "all'interno di una funzione"
      : parola === "interrompi"
        ? "all'interno di un ciclo ('mentre'/'per') o di un blocco 'scegli'"
        : "all'interno di un ciclo ('mentre'/'per')";
  return creaDiagnostica({
    codice: "TIP008",
    categoria: "Errore di tipo",
    intervallo,
    sorgente,
    messaggio: `L'istruzione '${parola}' può essere usata solo ${contesto}.`,
    suggerimento: `Sposta '${parola}' ${contesto} oppure rimuovila.`,
  });
}

// --- Errori a Tempo di Esecuzione (ESE* -> "Errore di esecuzione") ---

export function erroreEsecuzione(
  codice: string,
  messaggio: string,
  suggerimento: string,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice,
    categoria: "Errore di esecuzione",
    intervallo,
    sorgente,
    messaggio,
    suggerimento,
  });
}

export function erroreDivisionePerZero(
  operatore: "/" | "%" | "divisioneIntera",
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  const descrizione =
    operatore === "%"
      ? "calcolare il resto della divisione per zero"
      : "dividere per zero";
  return creaDiagnostica({
    codice: "ESE001",
    categoria: "Errore di esecuzione",
    intervallo,
    sorgente,
    messaggio: `Non è possibile ${descrizione}.`,
    suggerimento: "Controlla che il divisore sia diverso da 0 prima di eseguire l'operazione (es. se (b != 0) { ... }).",
  });
}

export function erroreIndiceFuoriLimiti(
  indice: number,
  lunghezza: number,
  tipoContenitore: "lista" | "testo",
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  const articolo = tipoContenitore === "lista" ? "della lista" : "del testo";
  const intervalloValido =
    lunghezza === 0
      ? `la ${tipoContenitore === "lista" ? "lista è vuota" : "stringa di testo è vuota"}`
      : `gli indici validi vanno da 0 a ${lunghezza - 1}`;
  return creaDiagnostica({
    codice: "ESE002",
    categoria: "Errore di esecuzione",
    intervallo,
    sorgente,
    messaggio: `Indice ${indice} fuori dai limiti ${articolo} (lunghezza ${lunghezza}).`,
    suggerimento: `Usa un indice intero valido: ${intervalloValido}.`,
  });
}

export function erroreProprietaInesistente(
  proprieta: string,
  simile: string | undefined,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  const suggerimento = simile
    ? `Forse intendevi '.${simile}'? Controlla il nome della proprietà nell'oggetto.`
    : `Verifica le chiavi presenti nell'oggetto (puoi ispezionarle con 'chiavi(oggetto)').`;
  return creaDiagnostica({
    codice: "ESE003",
    categoria: "Errore di esecuzione",
    intervallo,
    sorgente,
    messaggio: `La proprietà '${proprieta}' non esiste in questo oggetto.`,
    suggerimento,
  });
}

export function erroreRicorsioneInfinita(
  limite: number,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "ESE004",
    categoria: "Errore di esecuzione",
    intervallo,
    sorgente,
    messaggio: `Superato il limite massimo di chiamate annidate (${limite}): probabile ricorsione infinita.`,
    suggerimento:
      "Controlla che la funzione ricorsiva abbia una condizione di arresto (caso base) che prima o poi diventa vera.",
  });
}

export function erroreCicloInfinito(
  limitePassi: number,
  intervallo: IntervalloSorgente,
  sorgente: string,
): Diagnostica {
  return creaDiagnostica({
    codice: "ESE005",
    categoria: "Errore di esecuzione",
    intervallo,
    sorgente,
    messaggio: `Esecuzione interrotta dopo ${limitePassi} passi: probabile ciclo infinito.`,
    suggerimento:
      "Controlla che la condizione del ciclo 'mentre' o 'per' diventi prima o poi falsa (es. aggiornando la variabile contatore).",
  });
}
