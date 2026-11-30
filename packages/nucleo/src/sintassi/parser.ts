import {
  erroreCostanteSenzaValore,
  erroreCostruttoOOP,
  erroreOperatoreLogicoJS,
  erroreProvaSenzaCatturaOInfine,
  erroreSintassiGenerico,
  erroreUguaglianzaStrettaJS,
} from "../diagnostica/catalogo.js";
import type { Diagnostica, IntervalloSorgente } from "../diagnostica/tipi.js";
import type { TipoToken, Token } from "../lessico/token.js";
import type {
  AccessoIndice,
  AccessoProprieta,
  BersaglioAssegnazione,
  Blocco,
  CampoTipoOggetto,
  CasoScegli,
  DichiarazioneFunzione,
  DichiarazioneTipo,
  DichiarazioneVariabile,
  FunzioneEspressione,
  Identificatore,
  IstruzioneContinua,
  IstruzioneEspressione,
  IstruzioneInterrompi,
  IstruzioneLancia,
  IstruzioneMentre,
  IstruzionePerClassico,
  IstruzionePerIterazione,
  IstruzioneProva,
  IstruzioneRitorna,
  IstruzioneScegli,
  IstruzioneSe,
  ListaLetterale,
  NodoEspressione,
  NodoIstruzione,
  NodoTipo,
  NomeTipoPrimitivo,
  OggettoLetterale,
  OperatoreAssegnazione,
  OperatoreBinario,
  Parametro,
  ParametroTipoFunzione,
  Programma,
  ProprietaOggetto,
  TestoInterpolato,
} from "./ast.js";

export interface RisultatoParsing {
  readonly programma: Programma;
  readonly errori: readonly Diagnostica[];
}

const NOMI_TIPI_PRIMITIVI = new Set<NomeTipoPrimitivo>([
  "numero",
  "testo",
  "booleano",
  "vuoto",
  "nullo",
  "qualsiasi",
]);

const PREC_ASSEGNAZIONE = 1;
const PREC_TERNARIO = 3;
const PREC_O = 4;
const PREC_E = 5;
const PREC_UGUAGLIANZA = 6;
const PREC_RELAZIONALE = 7;
const PREC_ADDITIVO = 8;
const PREC_MOLTIPLICATIVO = 9;
const PREC_POTENZA = 10;
const PREC_UNARIO = 11;
const PREC_POSTFISSO = 12;

export function analizzaSintassi(
  token: readonly Token[],
  sorgente: string,
  origine = "programma.calvino",
): RisultatoParsing {
  const errori: Diagnostica[] = [];
  let pos = 0;

  function corrente(delta = 0): Token {
    const idx = Math.min(pos + delta, token.length - 1);
    return token[idx];
  }

  function eFine(): boolean {
    return corrente().tipo === "FineFile";
  }

  function controlla(tipo: TipoToken): boolean {
    return corrente().tipo === tipo;
  }

  function avanza(): Token {
    const t = corrente();
    if (pos < token.length - 1) {
      pos++;
    }
    return t;
  }

  function combinaIntervalli(
    inizio: IntervalloSorgente,
    fine: IntervalloSorgente,
  ): IntervalloSorgente {
    const lunghezza =
      inizio.riga === fine.riga
        ? Math.max(1, fine.offset + fine.lunghezza - inizio.offset)
        : Math.max(1, inizio.lunghezza);
    return {
      riga: inizio.riga,
      colonna: inizio.colonna,
      offset: inizio.offset,
      lunghezza,
      origine: inizio.origine,
    };
  }

  function segnalaTokenVietatoSePresente(t: Token): boolean {
    if (t.tipo === "ParolaVietataOOP") {
      errori.push(erroreCostruttoOOP(t.lessema, t.intervallo, sorgente));
      return true;
    }
    if (t.tipo === "UguaglianzaStrettaJS") {
      errori.push(erroreUguaglianzaStrettaJS(t.lessema, t.intervallo, sorgente));
      return true;
    }
    if (t.tipo === "OperatoreLogicoJS") {
      errori.push(erroreOperatoreLogicoJS(t.lessema, t.intervallo, sorgente));
      return true;
    }
    return false;
  }

  function consuma(
    tipo: TipoToken,
    messaggio: string,
    suggerimento: string,
    codice = "SIN001",
  ): Token {
    if (controlla(tipo)) {
      return avanza();
    }
    const t = corrente();
    if (!segnalaTokenVietatoSePresente(t)) {
      errori.push(erroreSintassiGenerico(messaggio, suggerimento, t.intervallo, sorgente, codice));
    }
    return t;
  }

  function consumaPuntoEVirgolaOpzionale(): void {
    while (controlla("PuntoEVirgola")) {
      avanza();
    }
  }

  function sincronizza(): void {
    avanza();
    while (!eFine()) {
      if (corrente().precedutoDaACapo) return;
      switch (corrente().tipo) {
        case "Costante":
        case "Variabile":
        case "Funzione":
        case "Tipo":
        case "Se":
        case "Mentre":
        case "Per":
        case "Scegli":
        case "Ritorna":
        case "Prova":
        case "Lancia":
        case "GraffaChiusa":
          return;
        default:
          avanza();
      }
    }
  }

  // --- Analisi Istruzioni ---

  function analizzaIstruzione(): NodoIstruzione | null {
    const t = corrente();
    if (segnalaTokenVietatoSePresente(t)) {
      sincronizza();
      return null;
    }

    switch (t.tipo) {
      case "PuntoEVirgola":
        avanza();
        return null;
      case "Costante":
      case "Variabile":
        return analizzaDichiarazioneVariabile(false);
      case "Funzione":
        if (corrente(1).tipo === "Identificatore") {
          return analizzaDichiarazioneFunzione();
        }
        return analizzaIstruzioneEspressione();
      case "Tipo":
        return analizzaDichiarazioneTipo();
      case "Se":
        return analizzaIstruzioneSe();
      case "Scegli":
        return analizzaIstruzioneScegli();
      case "Mentre":
        return analizzaIstruzioneMentre();
      case "Per":
        return analizzaIstruzionePer();
      case "Ritorna":
        return analizzaIstruzioneRitorna();
      case "Interrompi":
        return analizzaIstruzioneInterrompi();
      case "Continua":
        return analizzaIstruzioneContinua();
      case "Prova":
        return analizzaIstruzioneProva();
      case "Lancia":
        return analizzaIstruzioneLancia();
      case "GraffaAperta":
        return analizzaBlocco();
      default:
        return analizzaIstruzioneEspressione();
    }
  }

  function analizzaDichiarazioneVariabile(dentroIntestazionePer: boolean): DichiarazioneVariabile {
    const parola = avanza(); // Costante | Variabile
    const mutabile = parola.tipo === "Variabile";

    const nomeTok = consuma(
      "Identificatore",
      `Atteso un nome dopo '${parola.lessema}'.`,
      `Scrivi un nome valido dopo '${parola.lessema}' (es. ${parola.lessema} punteggio = 0).`,
      "SIN002",
    );

    let tipoAnnotato: NodoTipo | undefined;
    if (controlla("DuePunti")) {
      avanza();
      tipoAnnotato = analizzaTipo();
    }

    let inizializzatore: NodoEspressione | undefined;
    if (controlla("Uguale")) {
      avanza();
      inizializzatore = analizzaEspressione(0);
    } else if (!mutabile) {
      errori.push(erroreCostanteSenzaValore(nomeTok.lessema, nomeTok.intervallo, sorgente));
    }

    if (!dentroIntestazionePer) {
      consumaPuntoEVirgolaOpzionale();
    }

    const fine = inizializzatore?.intervallo ?? tipoAnnotato?.intervallo ?? nomeTok.intervallo;
    return {
      tipoNodo: "DichiarazioneVariabile",
      mutabile,
      nome: nomeTok.lessema,
      tipoAnnotato,
      inizializzatore,
      intervallo: combinaIntervalli(parola.intervallo, fine),
    };
  }

  function analizzaElencoParametri(): Parametro[] {
    const parametri: Parametro[] = [];
    if (controlla("TondaChiusa")) {
      return parametri;
    }

    while (!eFine() && !controlla("TondaChiusa")) {
      const nomeTok = consuma(
        "Identificatore",
        "Atteso il nome di un parametro nella funzione.",
        "Scrivi i nomi dei parametri separati da virgola (es. (a, b) oppure (a: numero, b: numero)).",
      );
      let tipoAnnotato: NodoTipo | undefined;
      if (controlla("DuePunti")) {
        avanza();
        tipoAnnotato = analizzaTipo();
      }
      parametri.push({
        nome: nomeTok.lessema,
        tipoAnnotato,
        intervallo: tipoAnnotato
          ? combinaIntervalli(nomeTok.intervallo, tipoAnnotato.intervallo)
          : nomeTok.intervallo,
      });

      if (controlla("Virgola")) {
        avanza();
      } else {
        break;
      }
    }

    return parametri;
  }

  function analizzaDichiarazioneFunzione(): DichiarazioneFunzione {
    const parola = avanza(); // funzione
    const nomeTok = consuma(
      "Identificatore",
      "Atteso il nome della funzione dopo 'funzione'.",
      "Scrivi un nome per la funzione (es. funzione saluta(nome) { ... }).",
    );
    consuma(
      "TondaAperta",
      `Attesa '(' dopo il nome della funzione '${nomeTok.lessema}'.`,
      `Racchiudi i parametri tra parentesi tonde: funzione ${nomeTok.lessema}(...) { ... }.`,
    );
    const parametri = analizzaElencoParametri();
    consuma(
      "TondaChiusa",
      "Attesa ')' alla fine dell'elenco parametri della funzione.",
      "Chiudi le parentesi tonde dei parametri con ')'.",
    );

    let tipoRitorno: NodoTipo | undefined;
    if (controlla("DuePunti")) {
      avanza();
      tipoRitorno = analizzaTipo();
    }

    const corpo = analizzaBlocco();
    return {
      tipoNodo: "DichiarazioneFunzione",
      nome: nomeTok.lessema,
      parametri,
      tipoRitorno,
      corpo,
      intervallo: combinaIntervalli(parola.intervallo, corpo.intervallo),
    };
  }

  function analizzaDichiarazioneTipo(): DichiarazioneTipo {
    const parola = avanza(); // tipo
    const nomeTok = consuma(
      "Identificatore",
      "Atteso il nome dell'alias di tipo dopo 'tipo'.",
      "Scrivi un nome per il tipo (es. tipo Punto = { x: numero, y: numero }).",
    );
    consuma(
      "Uguale",
      `Atteso '=' nella definizione del tipo '${nomeTok.lessema}'.`,
      `Scrivi '=' seguito dalla definizione del tipo (es. tipo ${nomeTok.lessema} = numero | testo).`,
    );
    const definizione = analizzaTipo();
    consumaPuntoEVirgolaOpzionale();
    return {
      tipoNodo: "DichiarazioneTipo",
      nome: nomeTok.lessema,
      definizione,
      intervallo: combinaIntervalli(parola.intervallo, definizione.intervallo),
    };
  }

  function analizzaBlocco(): Blocco {
    const apertura = consuma(
      "GraffaAperta",
      "Attesa '{' per aprire il blocco di istruzioni.",
      "Apri il blocco con '{' e chiudilo con '}'.",
    );
    const istruzioni: NodoIstruzione[] = [];
    while (!eFine() && !controlla("GraffaChiusa")) {
      const posPrima = pos;
      const istr = analizzaIstruzione();
      if (istr) {
        istruzioni.push(istr);
      } else if (pos === posPrima) {
        avanza();
      }
    }
    const chiusura = consuma(
      "GraffaChiusa",
      "Attesa '}' per chiudere il blocco di istruzioni.",
      "Aggiungi '}' alla fine del blocco.",
    );
    return {
      tipoNodo: "Blocco",
      istruzioni,
      intervallo: combinaIntervalli(apertura.intervallo, chiusura.intervallo),
    };
  }

  function analizzaIstruzioneSe(): IstruzioneSe {
    const parola = avanza(); // se
    consuma(
      "TondaAperta",
      "Attesa '(' dopo 'se'.",
      "Racchiudi la condizione tra parentesi tonde: se (condizione) { ... }.",
    );
    const condizione = analizzaEspressione(0);
    consuma(
      "TondaChiusa",
      "Attesa ')' dopo la condizione di 'se'.",
      "Chiudi la parentesi tonda della condizione con ')'.",
    );
    const ramoVero = analizzaBlocco();

    let ramoFalso: Blocco | IstruzioneSe | undefined;
    if (controlla("Altrimenti")) {
      avanza();
      if (controlla("Se")) {
        ramoFalso = analizzaIstruzioneSe();
      } else {
        ramoFalso = analizzaBlocco();
      }
    }

    return {
      tipoNodo: "IstruzioneSe",
      condizione,
      ramoVero,
      ramoFalso,
      intervallo: combinaIntervalli(parola.intervallo, (ramoFalso ?? ramoVero).intervallo),
    };
  }

  function analizzaIstruzioneScegli(): IstruzioneScegli {
    const parola = avanza(); // scegli
    consuma(
      "TondaAperta",
      "Attesa '(' dopo 'scegli'.",
      "Scrivi scegli (valore) { caso ...: ... }.",
    );
    const discriminante = analizzaEspressione(0);
    consuma(
      "TondaChiusa",
      "Attesa ')' dopo l'espressione di 'scegli'.",
      "Chiudi la parentesi tonda con ')'.",
    );
    consuma(
      "GraffaAperta",
      "Attesa '{' per aprire i casi di 'scegli'.",
      "Racchiudi i rami 'caso' e 'predefinito' tra '{' e '}'.",
    );

    const casi: CasoScegli[] = [];
    let predefinito: NodoIstruzione[] | undefined;

    while (!eFine() && !controlla("GraffaChiusa")) {
      if (controlla("Caso")) {
        const casoTok = avanza();
        const valore = analizzaEspressione(0);
        consuma(
          "DuePunti",
          "Atteso ':' dopo il valore del 'caso'.",
          "Scrivi ':' dopo il valore da confrontare (es. caso 1:).",
        );
        const istruzioni: NodoIstruzione[] = [];
        while (
          !eFine() &&
          !controlla("Caso") &&
          !controlla("Predefinito") &&
          !controlla("GraffaChiusa")
        ) {
          const posPrima = pos;
          const istr = analizzaIstruzione();
          if (istr) istruzioni.push(istr);
          else if (pos === posPrima) avanza();
        }
        casi.push({
          valore,
          istruzioni,
          intervallo: combinaIntervalli(casoTok.intervallo, valore.intervallo),
        });
      } else if (controlla("Predefinito")) {
        avanza();
        consuma(
          "DuePunti",
          "Atteso ':' dopo 'predefinito'.",
          "Scrivi 'predefinito:' prima delle istruzioni di riserva.",
        );
        predefinito = [];
        while (
          !eFine() &&
          !controlla("Caso") &&
          !controlla("Predefinito") &&
          !controlla("GraffaChiusa")
        ) {
          const posPrima = pos;
          const istr = analizzaIstruzione();
          if (istr) predefinito.push(istr);
          else if (pos === posPrima) avanza();
        }
      } else {
        const t = corrente();
        errori.push(
          erroreSintassiGenerico(
            `Dentro 'scegli' è atteso 'caso' oppure 'predefinito', trovato '${t.lessema}'.`,
            "Inizia ogni ramo con 'caso valore:' oppure 'predefinito:'.",
            t.intervallo,
            sorgente,
          ),
        );
        avanza();
      }
    }

    const chiusura = consuma(
      "GraffaChiusa",
      "Attesa '}' alla fine di 'scegli'.",
      "Chiudi il blocco 'scegli' con '}'.",
    );

    return {
      tipoNodo: "IstruzioneScegli",
      discriminante,
      casi,
      predefinito,
      intervallo: combinaIntervalli(parola.intervallo, chiusura.intervallo),
    };
  }

  function analizzaIstruzioneMentre(): IstruzioneMentre {
    const parola = avanza(); // mentre
    consuma(
      "TondaAperta",
      "Attesa '(' dopo 'mentre'.",
      "Racchiudi la condizione del ciclo tra parentesi: mentre (condizione) { ... }.",
    );
    const condizione = analizzaEspressione(0);
    consuma(
      "TondaChiusa",
      "Attesa ')' dopo la condizione di 'mentre'.",
      "Chiudi la parentesi tonda con ')'.",
    );
    const corpo = analizzaBlocco();
    return {
      tipoNodo: "IstruzioneMentre",
      condizione,
      corpo,
      intervallo: combinaIntervalli(parola.intervallo, corpo.intervallo),
    };
  }

  function analizzaIstruzionePer(): IstruzionePerClassico | IstruzionePerIterazione {
    const parola = avanza(); // per
    consuma(
      "TondaAperta",
      "Attesa '(' dopo 'per'.",
      "Scrivi per (costante x di lista) { ... } oppure per (variabile i = 0; i < 10; i += 1) { ... }.",
    );

    // Lookahead per distinguere `per (costante|variabile nome di|in collezione)`
    const eIterazione =
      (corrente(0).tipo === "Costante" || corrente(0).tipo === "Variabile") &&
      corrente(1).tipo === "Identificatore" &&
      (corrente(2).tipo === "Di" || corrente(2).tipo === "In");

    if (eIterazione) {
      const mutTok = avanza();
      const nomeTok = avanza();
      const modTok = avanza();
      const collezione = analizzaEspressione(0);
      consuma(
        "TondaChiusa",
        "Attesa ')' alla fine dell'intestazione del ciclo 'per'.",
        "Chiudi le parentesi tonde del ciclo 'per' con ')'.",
      );
      const corpo = analizzaBlocco();
      return {
        tipoNodo: "IstruzionePerIterazione",
        modalita: modTok.tipo === "Di" ? "di" : "in",
        mutabile: mutTok.tipo === "Variabile",
        nomeVariabile: nomeTok.lessema,
        collezione,
        corpo,
        intervallo: combinaIntervalli(parola.intervallo, corpo.intervallo),
      };
    }

    // Ciclo per classico: per (init; cond; agg) { ... }
    let inizializzazione: DichiarazioneVariabile | NodoEspressione | undefined;
    if (!controlla("PuntoEVirgola")) {
      if (controlla("Costante") || controlla("Variabile")) {
        inizializzazione = analizzaDichiarazioneVariabile(true);
      } else {
        inizializzazione = analizzaEspressione(0);
      }
    }
    consuma(
      "PuntoEVirgola",
      "Atteso ';' dopo l'inizializzazione del ciclo 'per'.",
      "Separa le tre parti del ciclo 'per' con ';': per (variabile i = 0; i < 5; i += 1) { ... }.",
    );

    let condizione: NodoEspressione | undefined;
    if (!controlla("PuntoEVirgola")) {
      condizione = analizzaEspressione(0);
    }
    consuma(
      "PuntoEVirgola",
      "Atteso ';' dopo la condizione del ciclo 'per'.",
      "Aggiungi ';' tra la condizione e l'aggiornamento del ciclo 'per'.",
    );

    let aggiornamento: NodoEspressione | undefined;
    if (!controlla("TondaChiusa")) {
      aggiornamento = analizzaEspressione(0);
    }
    consuma(
      "TondaChiusa",
      "Attesa ')' alla fine dell'intestazione del ciclo 'per'.",
      "Chiudi le parentesi tonde con ')'.",
    );
    const corpo = analizzaBlocco();

    return {
      tipoNodo: "IstruzionePerClassico",
      inizializzazione,
      condizione,
      aggiornamento,
      corpo,
      intervallo: combinaIntervalli(parola.intervallo, corpo.intervallo),
    };
  }

  function analizzaIstruzioneRitorna(): IstruzioneRitorna {
    const parola = avanza(); // ritorna
    let valore: NodoEspressione | undefined;
    if (
      !eFine() &&
      !controlla("PuntoEVirgola") &&
      !controlla("GraffaChiusa") &&
      !corrente().precedutoDaACapo
    ) {
      valore = analizzaEspressione(0);
    }
    consumaPuntoEVirgolaOpzionale();
    return {
      tipoNodo: "IstruzioneRitorna",
      valore,
      intervallo: valore ? combinaIntervalli(parola.intervallo, valore.intervallo) : parola.intervallo,
    };
  }

  function analizzaIstruzioneInterrompi(): IstruzioneInterrompi {
    const parola = avanza();
    consumaPuntoEVirgolaOpzionale();
    return {
      tipoNodo: "IstruzioneInterrompi",
      intervallo: parola.intervallo,
    };
  }

  function analizzaIstruzioneContinua(): IstruzioneContinua {
    const parola = avanza();
    consumaPuntoEVirgolaOpzionale();
    return {
      tipoNodo: "IstruzioneContinua",
      intervallo: parola.intervallo,
    };
  }

  function analizzaIstruzioneProva(): IstruzioneProva {
    const parola = avanza(); // prova
    const bloccoProva = analizzaBlocco();

    let nomeErrore: string | undefined;
    let bloccoCattura: Blocco | undefined;
    if (controlla("Cattura")) {
      avanza();
      if (controlla("TondaAperta")) {
        avanza();
        const errTok = consuma(
          "Identificatore",
          "Atteso il nome della variabile errore in 'cattura (...)'.",
          "Scrivi un nome per l'errore catturato (es. cattura (errore) { ... }).",
        );
        nomeErrore = errTok.lessema;
        consuma(
          "TondaChiusa",
          "Attesa ')' dopo il nome dell'errore in 'cattura'.",
          "Chiudi la parentesi tonda con ')'.",
        );
      }
      bloccoCattura = analizzaBlocco();
    }

    let bloccoInfine: Blocco | undefined;
    if (controlla("Infine")) {
      avanza();
      bloccoInfine = analizzaBlocco();
    }

    if (!bloccoCattura && !bloccoInfine) {
      errori.push(erroreProvaSenzaCatturaOInfine(parola.intervallo, sorgente));
    }

    const fine = bloccoInfine ?? bloccoCattura ?? bloccoProva;
    return {
      tipoNodo: "IstruzioneProva",
      bloccoProva,
      nomeErrore,
      bloccoCattura,
      bloccoInfine,
      intervallo: combinaIntervalli(parola.intervallo, fine.intervallo),
    };
  }

  function analizzaIstruzioneLancia(): IstruzioneLancia {
    const parola = avanza(); // lancia
    const espressione = analizzaEspressione(0);
    consumaPuntoEVirgolaOpzionale();
    return {
      tipoNodo: "IstruzioneLancia",
      espressione,
      intervallo: combinaIntervalli(parola.intervallo, espressione.intervallo),
    };
  }

  function analizzaIstruzioneEspressione(): IstruzioneEspressione {
    const espressione = analizzaEspressione(0);
    consumaPuntoEVirgolaOpzionale();
    return {
      tipoNodo: "IstruzioneEspressione",
      espressione,
      intervallo: espressione.intervallo,
    };
  }

  // --- Analisi Espressioni (Pratt Parser) ---

  function provaAnalizzareFunzioneFreccia(): FunzioneEspressione | null {
    // Caso 1: `x => ...`
    if (corrente(0).tipo === "Identificatore" && corrente(1).tipo === "Freccia") {
      const paramTok = avanza();
      avanza(); // =>
      const corpo = controlla("GraffaAperta") ? analizzaBlocco() : analizzaEspressione(0);
      return {
        tipoNodo: "FunzioneEspressione",
        parametri: [{ nome: paramTok.lessema, intervallo: paramTok.intervallo }],
        corpo,
        stile: "freccia",
        intervallo: combinaIntervalli(paramTok.intervallo, corpo.intervallo),
      };
    }

    // Caso 2: `(p1, p2) => ...` oppure `(p1: T): R => ...`
    if (!controlla("TondaAperta")) {
      return null;
    }

    const posSalvata = pos;
    const erroriSalvati = errori.length;

    const apertura = avanza(); // (
    const parametri: Parametro[] = [];
    let valido = true;

    if (!controlla("TondaChiusa")) {
      while (!eFine() && !controlla("TondaChiusa")) {
        if (!controlla("Identificatore")) {
          valido = false;
          break;
        }
        const nomeTok = avanza();
        let tipoAnnotato: NodoTipo | undefined;
        if (controlla("DuePunti")) {
          avanza();
          tipoAnnotato = analizzaTipo();
          if (errori.length > erroriSalvati) {
            valido = false;
            break;
          }
        }
        parametri.push({
          nome: nomeTok.lessema,
          tipoAnnotato,
          intervallo: tipoAnnotato
            ? combinaIntervalli(nomeTok.intervallo, tipoAnnotato.intervallo)
            : nomeTok.intervallo,
        });
        if (controlla("Virgola")) {
          avanza();
        } else {
          break;
        }
      }
    }

    if (valido && controlla("TondaChiusa")) {
      avanza(); // )
      let tipoRitorno: NodoTipo | undefined;
      if (controlla("DuePunti")) {
        avanza();
        tipoRitorno = analizzaTipo();
        if (errori.length > erroriSalvati) {
          valido = false;
        }
      }
      if (valido && controlla("Freccia")) {
        avanza(); // =>
        const corpo = controlla("GraffaAperta") ? analizzaBlocco() : analizzaEspressione(0);
        return {
          tipoNodo: "FunzioneEspressione",
          parametri,
          tipoRitorno,
          corpo,
          stile: "freccia",
          intervallo: combinaIntervalli(apertura.intervallo, corpo.intervallo),
        };
      }
    }

    // Ripristina stato speculativo
    pos = posSalvata;
    errori.length = erroriSalvati;
    return null;
  }

  function analizzaEspressione(precedenzaMinima: number): NodoEspressione {
    // Disambiguazione funzione freccia a precedenza bassa
    if (precedenzaMinima <= 2) {
      const freccia = provaAnalizzareFunzioneFreccia();
      if (freccia) {
        return freccia;
      }
    }

    let sinistra = analizzaPrefisso();

    while (!eFine()) {
      const tok = corrente();

      // Intercettazione operatori JS in posizione infissa
      if (tok.tipo === "UguaglianzaStrettaJS") {
        errori.push(erroreUguaglianzaStrettaJS(tok.lessema, tok.intervallo, sorgente));
        avanza();
        const destra = analizzaEspressione(PREC_UGUAGLIANZA + 1);
        sinistra = {
          tipoNodo: "EspressioneBinaria",
          operatore: tok.lessema === "===" ? "==" : "!=",
          sinistra,
          destra,
          intervallo: combinaIntervalli(sinistra.intervallo, destra.intervallo),
        };
        continue;
      }
      if (tok.tipo === "OperatoreLogicoJS" && (tok.lessema === "&&" || tok.lessema === "||")) {
        errori.push(erroreOperatoreLogicoJS(tok.lessema, tok.intervallo, sorgente));
        const prec = tok.lessema === "&&" ? PREC_E : PREC_O;
        avanza();
        const destra = analizzaEspressione(prec + 1);
        sinistra = {
          tipoNodo: "EspressioneBinaria",
          operatore: tok.lessema === "&&" ? "e" : "o",
          sinistra,
          destra,
          intervallo: combinaIntervalli(sinistra.intervallo, destra.intervallo),
        };
        continue;
      }

      // Postfissi: chiamata `(...)`, indice `[...]`, proprietà `.nome`
      if (tok.tipo === "TondaAperta" && !tok.precedutoDaACapo && precedenzaMinima <= PREC_POSTFISSO) {
        sinistra = analizzaChiamata(sinistra);
        continue;
      }
      if (tok.tipo === "QuadraAperta" && !tok.precedutoDaACapo && precedenzaMinima <= PREC_POSTFISSO) {
        sinistra = analizzaAccessoIndice(sinistra);
        continue;
      }
      if (tok.tipo === "Punto" && precedenzaMinima <= PREC_POSTFISSO) {
        sinistra = analizzaAccessoProprieta(sinistra);
        continue;
      }

      // Assegnazione (associativa a destra)
      const opAssegnazione = mappaOperatoreAssegnazione(tok.tipo);
      if (opAssegnazione && precedenzaMinima <= PREC_ASSEGNAZIONE) {
        avanza();
        const valore = analizzaEspressione(PREC_ASSEGNAZIONE);
        if (!eBersaglioAssegnabile(sinistra)) {
          errori.push(
            erroreSintassiGenerico(
              "A sinistra di un'assegnazione può comparire solo una variabile, una proprietà o un elemento di lista.",
              "Scrivi ad esempio 'x = 10', 'persona.nome = \"Ada\"' oppure 'lista[0] = 5'.",
              sinistra.intervallo,
              sorgente,
            ),
          );
          return valore;
        }
        sinistra = {
          tipoNodo: "Assegnazione",
          bersaglio: sinistra,
          operatore: opAssegnazione,
          valore,
          intervallo: combinaIntervalli(sinistra.intervallo, valore.intervallo),
        };
        continue;
      }

      // Operatore ternario `cond ? seVero : seFalso` (associativo a destra)
      if (tok.tipo === "Interrogativo" && precedenzaMinima <= PREC_TERNARIO) {
        avanza();
        const seVero = analizzaEspressione(0);
        consuma(
          "DuePunti",
          "Atteso ':' nell'operatore condizionale ternario.",
          "Completa l'espressione con ': valoreSeFalso' (es. condizione ? a : b).",
        );
        const seFalso = analizzaEspressione(PREC_TERNARIO);
        sinistra = {
          tipoNodo: "EspressioneTernaria",
          condizione: sinistra,
          seVero,
          seFalso,
          intervallo: combinaIntervalli(sinistra.intervallo, seFalso.intervallo),
        };
        continue;
      }

      // Operatori binari
      const infoBin = mappaOperatoreBinario(tok.tipo);
      if (!infoBin || infoBin.precedenza < precedenzaMinima) {
        break;
      }

      avanza();
      const prossimaPrec = infoBin.associativoADestra
        ? infoBin.precedenza
        : infoBin.precedenza + 1;
      const destra = analizzaEspressione(prossimaPrec);
      sinistra = {
        tipoNodo: "EspressioneBinaria",
        operatore: infoBin.operatore,
        sinistra,
        destra,
        intervallo: combinaIntervalli(sinistra.intervallo, destra.intervallo),
      };
    }

    return sinistra;
  }

  function analizzaPrefisso(): NodoEspressione {
    const t = corrente();

    if (t.tipo === "ParolaVietataOOP") {
      errori.push(erroreCostruttoOOP(t.lessema, t.intervallo, sorgente));
      avanza();
      return { tipoNodo: "Letterale", valore: null, tipoLetterale: "nullo", intervallo: t.intervallo };
    }

    if (t.tipo === "OperatoreLogicoJS" && t.lessema === "!") {
      errori.push(erroreOperatoreLogicoJS("!", t.intervallo, sorgente));
      avanza();
      const operando = analizzaEspressione(PREC_UNARIO);
      return {
        tipoNodo: "EspressioneUnaria",
        operatore: "non",
        operando,
        intervallo: combinaIntervalli(t.intervallo, operando.intervallo),
      };
    }

    // Operatori unari prefissi: -, +, non, tipoDi
    if (t.tipo === "Meno" || t.tipo === "Piu" || t.tipo === "Non" || t.tipo === "TipoDi") {
      avanza();
      const operatore =
        t.tipo === "Meno"
          ? "-"
          : t.tipo === "Piu"
            ? "+"
            : t.tipo === "Non"
              ? "non"
              : "tipoDi";
      const operando = analizzaEspressione(PREC_UNARIO);
      return {
        tipoNodo: "EspressioneUnaria",
        operatore,
        operando,
        intervallo: combinaIntervalli(t.intervallo, operando.intervallo),
      };
    }

    // Letterali primitivi
    if (t.tipo === "Numero") {
      avanza();
      return {
        tipoNodo: "Letterale",
        valore: t.valore as number,
        tipoLetterale: "numero",
        intervallo: t.intervallo,
      };
    }
    if (t.tipo === "Testo" || t.tipo === "TemplateSemplice") {
      avanza();
      return {
        tipoNodo: "Letterale",
        valore: t.valore as string,
        tipoLetterale: "testo",
        intervallo: t.intervallo,
      };
    }
    if (t.tipo === "TemplateInizio") {
      return analizzaTestoInterpolato();
    }
    if (t.tipo === "Vero" || t.tipo === "Falso") {
      avanza();
      return {
        tipoNodo: "Letterale",
        valore: t.tipo === "Vero",
        tipoLetterale: "booleano",
        intervallo: t.intervallo,
      };
    }
    if (t.tipo === "Nullo") {
      avanza();
      return {
        tipoNodo: "Letterale",
        valore: null,
        tipoLetterale: "nullo",
        intervallo: t.intervallo,
      };
    }

    // Identificatore
    if (t.tipo === "Identificatore") {
      avanza();
      return {
        tipoNodo: "Identificatore",
        nome: t.lessema,
        intervallo: t.intervallo,
      };
    }

    // Espressione tra parentesi tonde
    if (t.tipo === "TondaAperta") {
      const apertura = avanza();
      const interna = analizzaEspressione(0);
      const chiusura = consuma(
        "TondaChiusa",
        "Attesa ')' per chiudere l'espressione tra parentesi.",
        "Aggiungi ')' alla fine dell'espressione.",
      );
      return {
        ...interna,
        intervallo: combinaIntervalli(apertura.intervallo, chiusura.intervallo),
      };
    }

    // Lista letterale `[a, b, c]`
    if (t.tipo === "QuadraAperta") {
      return analizzaListaLetterale();
    }

    // Oggetto letterale `{ chiave: valore }`
    if (t.tipo === "GraffaAperta") {
      return analizzaOggettoLetterale();
    }

    // Funzione anonima `funzione (a, b) { ... }`
    if (t.tipo === "Funzione") {
      return analizzaFunzioneAnonima();
    }

    // Errore sintattico su token inatteso
    if (!segnalaTokenVietatoSePresente(t)) {
      const descrizione =
        t.tipo === "FineFile"
          ? "Fine del programma inattesa: manca un valore o un'espressione."
          : `Espressione non valida: trovato '${t.lessema}' in un punto inatteso.`;
      errori.push(
        erroreSintassiGenerico(
          descrizione,
          "Controlla che l'istruzione sia completa e che non manchino parentesi o operandi.",
          t.intervallo,
          sorgente,
        ),
      );
    }
    if (!eFine()) {
      avanza();
    }
    return {
      tipoNodo: "Letterale",
      valore: null,
      tipoLetterale: "nullo",
      intervallo: t.intervallo,
    };
  }

  function analizzaTestoInterpolato(): TestoInterpolato {
    const inizio = avanza(); // TemplateInizio
    const parti: (string | NodoEspressione)[] = [inizio.valore as string];

    let fineIntervallo = inizio.intervallo;
    while (!eFine()) {
      const expr = analizzaEspressione(0);
      parti.push(expr);
      if (controlla("TemplateMezzo")) {
        const mezzo = avanza();
        parti.push(mezzo.valore as string);
        fineIntervallo = mezzo.intervallo;
      } else if (controlla("TemplateFine")) {
        const fine = avanza();
        parti.push(fine.valore as string);
        fineIntervallo = fine.intervallo;
        break;
      } else {
        const t = corrente();
        errori.push(
          erroreSintassiGenerico(
            "Interpolazione `${...}` nel testo non chiusa correttamente.",
            "Chiudi l'espressione con '}' e termina il testo interpolato con '`'.",
            t.intervallo,
            sorgente,
          ),
        );
        break;
      }
    }

    return {
      tipoNodo: "TestoInterpolato",
      parti,
      intervallo: combinaIntervalli(inizio.intervallo, fineIntervallo),
    };
  }

  function analizzaListaLetterale(): ListaLetterale {
    const apertura = avanza(); // [
    const elementi: NodoEspressione[] = [];
    while (!eFine() && !controlla("QuadraChiusa")) {
      elementi.push(analizzaEspressione(0));
      if (controlla("Virgola")) {
        avanza();
      } else {
        break;
      }
    }
    const chiusura = consuma(
      "QuadraChiusa",
      "Attesa ']' per chiudere la lista.",
      "Chiudi gli elementi della lista con ']' (es. [1, 2, 3]).",
    );
    return {
      tipoNodo: "ListaLetterale",
      elementi,
      intervallo: combinaIntervalli(apertura.intervallo, chiusura.intervallo),
    };
  }

  function analizzaOggettoLetterale(): OggettoLetterale {
    const apertura = avanza(); // {
    const proprieta: ProprietaOggetto[] = [];

    while (!eFine() && !controlla("GraffaChiusa")) {
      const chiaveTok = corrente();
      let chiave: string;
      let chiaveIntervallo = chiaveTok.intervallo;

      if (chiaveTok.tipo === "Identificatore") {
        avanza();
        chiave = chiaveTok.lessema;
      } else if (chiaveTok.tipo === "Testo") {
        avanza();
        chiave = chiaveTok.valore as string;
      } else {
        errori.push(
          erroreSintassiGenerico(
            `Atteso il nome di una proprietà nell'oggetto, trovato '${chiaveTok.lessema}'.`,
            'Scrivi le proprietà nella forma { nome: "Ada", eta: 20 }.',
            chiaveTok.intervallo,
            sorgente,
          ),
        );
        avanza();
        continue;
      }

      if (controlla("DuePunti")) {
        avanza();
        const valore = analizzaEspressione(0);
        proprieta.push({
          chiave,
          valore,
          intervallo: combinaIntervalli(chiaveIntervallo, valore.intervallo),
        });
      } else if (chiaveTok.tipo === "Identificatore") {
        // Forma abbreviata `{ chiave }`
        const valore: Identificatore = {
          tipoNodo: "Identificatore",
          nome: chiave,
          intervallo: chiaveIntervallo,
        };
        proprieta.push({
          chiave,
          valore,
          intervallo: chiaveIntervallo,
        });
      } else {
        errori.push(
          erroreSintassiGenerico(
            `Atteso ':' dopo la chiave '${chiave}' nell'oggetto.`,
            `Scrivi '${chiave}: valore' all'interno dell'oggetto.`,
            corrente().intervallo,
            sorgente,
          ),
        );
      }

      if (controlla("Virgola")) {
        avanza();
      } else {
        break;
      }
    }

    const chiusura = consuma(
      "GraffaChiusa",
      "Attesa '}' per chiudere l'oggetto.",
      "Chiudi le proprietà dell'oggetto con '}'.",
    );

    return {
      tipoNodo: "OggettoLetterale",
      proprieta,
      intervallo: combinaIntervalli(apertura.intervallo, chiusura.intervallo),
    };
  }

  function analizzaFunzioneAnonima(): FunzioneEspressione {
    const parola = avanza(); // funzione
    consuma(
      "TondaAperta",
      "Attesa '(' dopo 'funzione'.",
      "Scrivi funzione (parametri) { ... }.",
    );
    const parametri = analizzaElencoParametri();
    consuma(
      "TondaChiusa",
      "Attesa ')' dopo i parametri della funzione anonima.",
      "Chiudi i parametri con ')'.",
    );
    let tipoRitorno: NodoTipo | undefined;
    if (controlla("DuePunti")) {
      avanza();
      tipoRitorno = analizzaTipo();
    }
    const corpo = analizzaBlocco();
    return {
      tipoNodo: "FunzioneEspressione",
      parametri,
      tipoRitorno,
      corpo,
      stile: "funzione",
      intervallo: combinaIntervalli(parola.intervallo, corpo.intervallo),
    };
  }

  function analizzaChiamata(chiamato: NodoEspressione): NodoEspressione {
    avanza(); // (
    const argomenti: NodoEspressione[] = [];
    while (!eFine() && !controlla("TondaChiusa")) {
      argomenti.push(analizzaEspressione(0));
      if (controlla("Virgola")) {
        avanza();
      } else {
        break;
      }
    }
    const chiusura = consuma(
      "TondaChiusa",
      "Attesa ')' alla fine degli argomenti della chiamata.",
      "Chiudi la chiamata di funzione con ')'.",
    );
    return {
      tipoNodo: "Chiamata",
      chiamato,
      argomenti,
      intervallo: combinaIntervalli(chiamato.intervallo, chiusura.intervallo),
    };
  }

  function analizzaAccessoIndice(oggetto: NodoEspressione): AccessoIndice {
    avanza(); // [
    const indice = analizzaEspressione(0);
    const chiusura = consuma(
      "QuadraChiusa",
      "Attesa ']' dopo l'indice.",
      "Chiudi l'accesso per indice con ']' (es. lista[0]).",
    );
    return {
      tipoNodo: "AccessoIndice",
      oggetto,
      indice,
      intervallo: combinaIntervalli(oggetto.intervallo, chiusura.intervallo),
    };
  }

  function analizzaAccessoProprieta(oggetto: NodoEspressione): AccessoProprieta {
    avanza(); // .
    const nomeTok = consuma(
      "Identificatore",
      "Atteso il nome di una proprietà o di un metodo dopo '.'.",
      "Scrivi un nome valido dopo il punto (es. testo.maiuscolo() o persona.nome).",
    );
    return {
      tipoNodo: "AccessoProprieta",
      oggetto,
      proprieta: nomeTok.lessema,
      intervallo: combinaIntervalli(oggetto.intervallo, nomeTok.intervallo),
    };
  }

  // --- Analisi Annotazioni di Tipo ---

  function analizzaTipo(): NodoTipo {
    const primo = analizzaTipoPostfisso();
    if (!controlla("BarraVerticale")) {
      return primo;
    }
    const membri: NodoTipo[] = [primo];
    let ultimo = primo;
    while (controlla("BarraVerticale")) {
      avanza();
      ultimo = analizzaTipoPostfisso();
      membri.push(ultimo);
    }
    return {
      tipoNodo: "TipoUnione",
      membri,
      intervallo: combinaIntervalli(primo.intervallo, ultimo.intervallo),
    };
  }

  function analizzaTipoPostfisso(): NodoTipo {
    let tipo = analizzaTipoPrimario();
    while (controlla("QuadraAperta") && corrente(1).tipo === "QuadraChiusa") {
      avanza(); // [
      const chiusura = avanza(); // ]
      tipo = {
        tipoNodo: "TipoLista",
        elemento: tipo,
        intervallo: combinaIntervalli(tipo.intervallo, chiusura.intervallo),
      };
    }
    return tipo;
  }

  function analizzaTipoPrimario(): NodoTipo {
    const t = corrente();

    if (t.tipo === "Nullo") {
      avanza();
      return { tipoNodo: "TipoPrimitivo", nome: "nullo", intervallo: t.intervallo };
    }

    if (t.tipo === "Identificatore") {
      if (NOMI_TIPI_PRIMITIVI.has(t.lessema as NomeTipoPrimitivo)) {
        avanza();
        return {
          tipoNodo: "TipoPrimitivo",
          nome: t.lessema as NomeTipoPrimitivo,
          intervallo: t.intervallo,
        };
      }
      if (t.lessema === "Lista" && corrente(1).tipo === "Minore") {
        avanza(); // Lista
        avanza(); // <
        const elemento = analizzaTipo();
        const chiusura = consuma(
          "Maggiore",
          "Atteso '>' per chiudere il tipo 'Lista<...>'.",
          "Chiudi il tipo della lista con '>' (es. Lista<numero>).",
        );
        return {
          tipoNodo: "TipoLista",
          elemento,
          intervallo: combinaIntervalli(t.intervallo, chiusura.intervallo),
        };
      }
      avanza();
      return {
        tipoNodo: "TipoRiferimento",
        nome: t.lessema,
        intervallo: t.intervallo,
      };
    }

    // Tipo oggetto `{ campo: T, altro?: U }`
    if (t.tipo === "GraffaAperta") {
      const apertura = avanza();
      const campi: CampoTipoOggetto[] = [];
      while (!eFine() && !controlla("GraffaChiusa")) {
        const nomeTok = consuma(
          "Identificatore",
          "Atteso il nome di un campo nel tipo oggetto.",
          "Scrivi i campi nella forma { nome: testo, eta: numero }.",
        );
        let opzionale = false;
        if (controlla("Interrogativo")) {
          avanza();
          opzionale = true;
        }
        consuma(
          "DuePunti",
          `Atteso ':' dopo il nome del campo '${nomeTok.lessema}'.`,
          `Specifica il tipo del campo dopo ':' (es. ${nomeTok.lessema}: testo).`,
        );
        const tipoCampo = analizzaTipo();
        campi.push({
          nome: nomeTok.lessema,
          tipo: tipoCampo,
          opzionale,
          intervallo: combinaIntervalli(nomeTok.intervallo, tipoCampo.intervallo),
        });
        if (controlla("Virgola") || controlla("PuntoEVirgola")) {
          avanza();
        } else {
          break;
        }
      }
      const chiusura = consuma(
        "GraffaChiusa",
        "Attesa '}' per chiudere il tipo oggetto.",
        "Chiudi il tipo oggetto con '}'.",
      );
      return {
        tipoNodo: "TipoOggetto",
        campi,
        intervallo: combinaIntervalli(apertura.intervallo, chiusura.intervallo),
      };
    }

    // Tipo funzione `(a: T, b: U) => R` oppure tipo tra parentesi `(T)`
    if (t.tipo === "TondaAperta") {
      const posSalvata = pos;
      const erroriSalvati = errori.length;

      const apertura = avanza(); // (
      const parametri: ParametroTipoFunzione[] = [];
      let eTipoFunzione = true;

      if (!controlla("TondaChiusa")) {
        while (!eFine() && !controlla("TondaChiusa")) {
          if (corrente(0).tipo === "Identificatore" && corrente(1).tipo === "DuePunti") {
            const nomeParam = avanza().lessema;
            avanza(); // :
            const tipoParam = analizzaTipo();
            parametri.push({ nome: nomeParam, tipo: tipoParam });
          } else {
            const tipoParam = analizzaTipo();
            parametri.push({ tipo: tipoParam });
          }
          if (errori.length > erroriSalvati) {
            eTipoFunzione = false;
            break;
          }
          if (controlla("Virgola")) {
            avanza();
          } else {
            break;
          }
        }
      }

      if (eTipoFunzione && controlla("TondaChiusa")) {
        avanza(); // )
        if (controlla("Freccia")) {
          avanza(); // =>
          const ritorno = analizzaTipo();
          return {
            tipoNodo: "TipoFunzione",
            parametri,
            ritorno,
            intervallo: combinaIntervalli(apertura.intervallo, ritorno.intervallo),
          };
        }
      }

      // Altrimenti è un tipo tra parentesi `(Tipo)`
      pos = posSalvata;
      errori.length = erroriSalvati;
      avanza(); // (
      const interno = analizzaTipo();
      const chiusura = consuma(
        "TondaChiusa",
        "Attesa ')' per chiudere il tipo tra parentesi.",
        "Chiudi le parentesi del tipo con ')'.",
      );
      return {
        ...interno,
        intervallo: combinaIntervalli(apertura.intervallo, chiusura.intervallo),
      };
    }

    errori.push(
      erroreSintassiGenerico(
        `Atteso un nome di tipo, trovato '${t.lessema || "fine file"}'.`,
        "Usa un tipo valido in italiano come 'numero', 'testo', 'booleano', 'Lista<numero>' o un alias definito con 'tipo'.",
        t.intervallo,
        sorgente,
      ),
    );
    if (!eFine()) {
      avanza();
    }
    return { tipoNodo: "TipoPrimitivo", nome: "qualsiasi", intervallo: t.intervallo };
  }

  // --- Loop principale Programma ---

  const istruzioni: NodoIstruzione[] = [];
  const inizioProgramma = corrente().intervallo;

  while (!eFine()) {
    const posPrima = pos;
    const istr = analizzaIstruzione();
    if (istr) {
      istruzioni.push(istr);
    } else if (pos === posPrima) {
      avanza();
    }
  }

  const fineProgramma = corrente().intervallo;
  const programma: Programma = {
    tipoNodo: "Programma",
    origine,
    istruzioni,
    intervallo: combinaIntervalli(inizioProgramma, fineProgramma),
  };

  return { programma, errori };
}

function eBersaglioAssegnabile(nodo: NodoEspressione): nodo is BersaglioAssegnazione {
  return (
    nodo.tipoNodo === "Identificatore" ||
    nodo.tipoNodo === "AccessoProprieta" ||
    nodo.tipoNodo === "AccessoIndice"
  );
}

function mappaOperatoreAssegnazione(tipo: TipoToken): OperatoreAssegnazione | undefined {
  switch (tipo) {
    case "Uguale":
      return "=";
    case "PiuUguale":
      return "+=";
    case "MenoUguale":
      return "-=";
    case "AsteriscoUguale":
      return "*=";
    case "BarraUguale":
      return "/=";
    default:
      return undefined;
  }
}

function mappaOperatoreBinario(
  tipo: TipoToken,
): { operatore: OperatoreBinario; precedenza: number; associativoADestra: boolean } | undefined {
  switch (tipo) {
    case "O":
      return { operatore: "o", precedenza: PREC_O, associativoADestra: false };
    case "E":
      return { operatore: "e", precedenza: PREC_E, associativoADestra: false };
    case "UgualeUguale":
      return { operatore: "==", precedenza: PREC_UGUAGLIANZA, associativoADestra: false };
    case "Diverso":
      return { operatore: "!=", precedenza: PREC_UGUAGLIANZA, associativoADestra: false };
    case "Minore":
      return { operatore: "<", precedenza: PREC_RELAZIONALE, associativoADestra: false };
    case "MinoreUguale":
      return { operatore: "<=", precedenza: PREC_RELAZIONALE, associativoADestra: false };
    case "Maggiore":
      return { operatore: ">", precedenza: PREC_RELAZIONALE, associativoADestra: false };
    case "MaggioreUguale":
      return { operatore: ">=", precedenza: PREC_RELAZIONALE, associativoADestra: false };
    case "Piu":
      return { operatore: "+", precedenza: PREC_ADDITIVO, associativoADestra: false };
    case "Meno":
      return { operatore: "-", precedenza: PREC_ADDITIVO, associativoADestra: false };
    case "Asterisco":
      return { operatore: "*", precedenza: PREC_MOLTIPLICATIVO, associativoADestra: false };
    case "Barra":
      return { operatore: "/", precedenza: PREC_MOLTIPLICATIVO, associativoADestra: false };
    case "Percento":
      return { operatore: "%", precedenza: PREC_MOLTIPLICATIVO, associativoADestra: false };
    case "Potenza":
      return { operatore: "**", precedenza: PREC_POTENZA, associativoADestra: true };
    default:
      return undefined;
  }
}
