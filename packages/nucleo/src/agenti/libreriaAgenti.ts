import { suggerisciSimile } from "../diagnostica/suggerimenti.js";
import {
  VALORE_NULLO,
  VALORE_VUOTO,
  eNumeroFinito,
  tipoDiValore,
  valoreBooleano,
  valoreLista,
  valoreNumero,
  valoreOggetto,
  valoreTesto,
  type ContestoChiamataNativa,
  type ValoreCalvino,
  type ValoreFunzioneNativa,
  type ValoreFunzioneUtente,
  type ValoreOggetto,
} from "../esecutore/valori.js";
import { COLORI_ITALIANI, risolviColore } from "../grafica/colori.js";
import {
  angoloVerso,
  azzeraContenutoMondo,
  calcolaDimensioneCellaPredefinita,
  creaNuovoAgente,
  diffondiProprieta,
  distanzaMondo,
  evaporaProprieta,
  formattaColoreInTesto,
  inizializzaMondo,
  normalizzaAngolo,
  notificaDriverAgenti,
  ottieniCella,
  rimuoviAgente,
  spostaAgenteA,
  spostaAgenteAvanti,
  viciniCella,
} from "./mondo.js";
import {
  DIMENSIONE_CELLA_MAX,
  DIMENSIONE_CELLA_MIN,
  DIMENSIONE_MAX_MONDO,
  FORME_AGENTE,
  MAX_AGENTI_VIVI,
  PPS_MASSIMO,
  PPS_MINIMO,
  type DatiAgente,
  type DatiCella,
  type FormaAgente,
  type StatoMondoAgenti,
} from "./tipiAgenti.js";

const agentiDaOggetto = new WeakMap<ValoreOggetto, DatiAgente>();
const celleDaOggetto = new WeakMap<ValoreOggetto, DatiCella>();

function fnNativa(
  nome: string,
  chiama: (
    argomenti: readonly ValoreCalvino[],
    contesto: ContestoChiamataNativa,
  ) => ValoreCalvino,
): ValoreFunzioneNativa {
  return { genere: "funzioneNativa", nome, chiama };
}

function esigiNumero(
  val: ValoreCalvino | undefined,
  nomeFunzione: string,
  posizione: number,
  ctx: ContestoChiamataNativa,
): number {
  if (!val || val.genere !== "numero" || !eNumeroFinito(val.valore)) {
    ctx.lanciaErrore(
      "ESE006",
      `La funzione '${nomeFunzione}' attende un numero come argomento ${posizione}, ma ha ricevuto '${val ? tipoDiValore(val) : "vuoto"}'.`,
      `Passa un valore numerico valido a '${nomeFunzione}'.`,
    );
  }
  return val.valore;
}

function esigiTesto(
  val: ValoreCalvino | undefined,
  nomeFunzione: string,
  posizione: number,
  ctx: ContestoChiamataNativa,
): string {
  if (!val || val.genere !== "testo") {
    ctx.lanciaErrore(
      "ESE006",
      `La funzione '${nomeFunzione}' attende un testo come argomento ${posizione}, ma ha ricevuto '${val ? tipoDiValore(val) : "vuoto"}'.`,
      `Passa un valore di tipo 'testo' a '${nomeFunzione}'.`,
    );
  }
  return val.valore;
}

function esigiBooleano(
  val: ValoreCalvino | undefined,
  nomeFunzione: string,
  posizione: number,
  ctx: ContestoChiamataNativa,
): boolean {
  if (!val || val.genere !== "booleano") {
    ctx.lanciaErrore(
      "ESE006",
      `La funzione '${nomeFunzione}' attende un booleano (vero o falso) come argomento ${posizione}, ma ha ricevuto '${val ? tipoDiValore(val) : "vuoto"}'.`,
      `Passa 'vero' o 'falso' a '${nomeFunzione}'.`,
    );
  }
  return val.valore;
}

function esigiFunzione(
  val: ValoreCalvino | undefined,
  nomeFunzione: string,
  ctx: ContestoChiamataNativa,
): ValoreFunzioneUtente | ValoreFunzioneNativa {
  if (!val || (val.genere !== "funzioneUtente" && val.genere !== "funzioneNativa")) {
    ctx.lanciaErrore(
      "ESE006",
      `La funzione '${nomeFunzione}' richiede una funzione come argomento.`,
      `Passa una funzione o una funzione freccia, ad esempio ${nomeFunzione}((a) => { ... }).`,
    );
  }
  return val;
}

function esigiNumeroArgomenti(
  args: readonly ValoreCalvino[],
  min: number,
  max: number,
  nomeFunzione: string,
  esempio: string,
  ctx: ContestoChiamataNativa,
): void {
  if (args.length < min || args.length > max) {
    const attesi = min === max ? `${min}` : `da ${min} a ${max}`;
    ctx.lanciaErrore(
      "ESE008",
      `'${nomeFunzione}' attende ${attesi} argomenti, ma ne hai passati ${args.length}.`,
      `Scrivi ad esempio ${esempio}.`,
    );
  }
}

function esigiMondoCreato(
  stato: StatoMondoAgenti,
  nomeFunzione: string,
  ctx: ContestoChiamataNativa,
): void {
  if (!stato.mondoCreato) {
    ctx.lanciaErrore(
      "AGE001",
      `Non puoi usare '${nomeFunzione}' prima di aver creato un mondo.`,
      "Chiama prima Agenti.creaMondo(30, 30) per inizializzare il mondo della simulazione.",
    );
  }
}

function esigiAgenteVivo(
  agente: DatiAgente,
  nomeOperazione: string,
  ctx: ContestoChiamataNativa,
): void {
  if (!agente.vivo) {
    ctx.lanciaErrore(
      "AGE004",
      `Questo agente (id ${agente.id}) è già stato eliminato e non può più eseguire '${nomeOperazione}'.`,
      "Controlla prima con a.vivo() se l'agente è ancora presente nel mondo.",
    );
  }
}

function estraiCoordinateBersaglio(
  bersaglio: ValoreCalvino | undefined,
  nomeOperazione: string,
  ctx: ContestoChiamataNativa,
): { x: number; y: number } {
  if (!bersaglio || bersaglio.genere !== "oggetto") {
    ctx.lanciaErrore(
      "AGE010",
      `Il bersaglio passato a '${nomeOperazione}' deve essere un agente o una cella.`,
      "Passa un agente (es. vicino) oppure una cella (es. Agenti.cella(10, 10)).",
    );
  }

  const agente = agentiDaOggetto.get(bersaglio);
  if (agente) {
    esigiAgenteVivo(agente, nomeOperazione, ctx);
    return { x: agente.x, y: agente.y };
  }

  const cella = celleDaOggetto.get(bersaglio);
  if (cella) {
    return { x: cella.x + 0.5, y: cella.y + 0.5 };
  }

  ctx.lanciaErrore(
    "AGE010",
    `Il bersaglio passato a '${nomeOperazione}' non è un agente né una cella valida.`,
    "Passa un agente (da Agenti.tutti() o a.vicini(...)) oppure una cella (da Agenti.cella(x, y)).",
  );
}

export function creaOggettoAgenti(stato: StatoMondoAgenti): ValoreOggetto {
  const creaValoreCella = (dati: DatiCella): ValoreOggetto => {
    const campi = new Map<string, ValoreCalvino>([
      ["x", valoreNumero(dati.x)],
      ["y", valoreNumero(dati.y)],
      [
        "colore",
        fnNativa("Cella.colore", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "cella.colore", "c.colore()", ctx);
          return valoreTesto(formattaColoreInTesto(dati.colore));
        }),
      ],
      [
        "impostaColore",
        fnNativa("Cella.impostaColore", (args, ctx) => {
          dati.colore = risolviColore(args, "cella.impostaColore", ctx);
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
      [
        "leggi",
        fnNativa("Cella.leggi", (args, ctx) => {
          esigiNumeroArgomenti(args, 1, 2, "cella.leggi", 'c.leggi("feromone", 0)', ctx);
          const chiave = esigiTesto(args[0], "cella.leggi", 1, ctx);
          const valore = dati.proprieta.get(chiave);
          if (valore !== undefined) {
            return valore;
          }
          return args.length === 2 ? args[1] : VALORE_NULLO;
        }),
      ],
      [
        "imposta",
        fnNativa("Cella.imposta", (args, ctx) => {
          esigiNumeroArgomenti(args, 2, 2, "cella.imposta", 'c.imposta("feromone", 10)', ctx);
          const chiave = esigiTesto(args[0], "cella.imposta", 1, ctx);
          dati.proprieta.set(chiave, args[1]);
          return VALORE_VUOTO;
        }),
      ],
      [
        "vicini",
        fnNativa("Cella.vicini", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 1, "cella.vicini", "c.vicini()", ctx);
          const diagonali =
            args.length === 1 ? esigiBooleano(args[0], "cella.vicini", 1, ctx) : true;
          return valoreLista(
            viciniCella(stato, dati.x, dati.y, diagonali).map(creaValoreCella),
          );
        }),
      ],
      [
        "agentiQui",
        fnNativa("Cella.agentiQui", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 1, "cella.agentiQui", "c.agentiQui()", ctx);
          const filtroSpecie =
            args.length === 1 ? esigiTesto(args[0], "cella.agentiQui", 1, ctx) : null;
          const trovati = stato.agenti.filter((a) => {
            if (!a.vivo) return false;
            if (filtroSpecie !== null && a.specie !== filtroSpecie) return false;
            const cx = Math.floor(a.x) % stato.larghezza;
            const cy = Math.floor(a.y) % stato.altezza;
            return cx === dati.x && cy === dati.y;
          });
          return valoreLista(trovati.map(creaValoreAgente));
        }),
      ],
    ]);

    const ogg = valoreOggetto(campi);
    celleDaOggetto.set(ogg, dati);
    return ogg;
  };

  const creaValoreAgente = (dati: DatiAgente): ValoreOggetto => {
    const campi = new Map<string, ValoreCalvino>([
      ["id", valoreNumero(dati.id)],
      ["specie", valoreTesto(dati.specie)],
      [
        "x",
        fnNativa("Agente.x", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "agente.x", "a.x()", ctx);
          return valoreNumero(dati.x);
        }),
      ],
      [
        "y",
        fnNativa("Agente.y", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "agente.y", "a.y()", ctx);
          return valoreNumero(dati.y);
        }),
      ],
      [
        "direzione",
        fnNativa("Agente.direzione", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "agente.direzione", "a.direzione()", ctx);
          return valoreNumero(dati.direzione);
        }),
      ],
      [
        "colore",
        fnNativa("Agente.colore", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "agente.colore", "a.colore()", ctx);
          return valoreTesto(formattaColoreInTesto(dati.colore));
        }),
      ],
      [
        "dimensione",
        fnNativa("Agente.dimensione", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "agente.dimensione", "a.dimensione()", ctx);
          return valoreNumero(dati.dimensione);
        }),
      ],
      [
        "forma",
        fnNativa("Agente.forma", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "agente.forma", "a.forma()", ctx);
          return valoreTesto(dati.forma);
        }),
      ],
      [
        "vivo",
        fnNativa("Agente.vivo", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "agente.vivo", "a.vivo()", ctx);
          return valoreBooleano(dati.vivo);
        }),
      ],
      [
        "leggi",
        fnNativa("Agente.leggi", (args, ctx) => {
          esigiNumeroArgomenti(args, 1, 2, "agente.leggi", 'a.leggi("energia", 0)', ctx);
          const chiave = esigiTesto(args[0], "agente.leggi", 1, ctx);
          const val = dati.proprieta.get(chiave);
          if (val !== undefined) return val;
          return args.length === 2 ? args[1] : VALORE_NULLO;
        }),
      ],
      [
        "imposta",
        fnNativa("Agente.imposta", (args, ctx) => {
          esigiNumeroArgomenti(args, 2, 2, "agente.imposta", 'a.imposta("energia", 10)', ctx);
          esigiAgenteVivo(dati, "imposta", ctx);
          const chiave = esigiTesto(args[0], "agente.imposta", 1, ctx);
          dati.proprieta.set(chiave, args[1]);
          return VALORE_VUOTO;
        }),
      ],
      [
        "avanza",
        fnNativa("Agente.avanza", (args, ctx) => {
          esigiNumeroArgomenti(args, 1, 1, "agente.avanza", "a.avanza(1)", ctx);
          esigiAgenteVivo(dati, "avanza", ctx);
          const d = esigiNumero(args[0], "agente.avanza", 1, ctx);
          spostaAgenteAvanti(stato, dati, d);
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
      [
        "indietro",
        fnNativa("Agente.indietro", (args, ctx) => {
          esigiNumeroArgomenti(args, 1, 1, "agente.indietro", "a.indietro(1)", ctx);
          esigiAgenteVivo(dati, "indietro", ctx);
          const d = esigiNumero(args[0], "agente.indietro", 1, ctx);
          spostaAgenteAvanti(stato, dati, -d);
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
      [
        "giraDestra",
        fnNativa("Agente.giraDestra", (args, ctx) => {
          esigiNumeroArgomenti(args, 1, 1, "agente.giraDestra", "a.giraDestra(30)", ctx);
          esigiAgenteVivo(dati, "giraDestra", ctx);
          const g = esigiNumero(args[0], "agente.giraDestra", 1, ctx);
          dati.direzione = normalizzaAngolo(dati.direzione + g);
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
      [
        "giraSinistra",
        fnNativa("Agente.giraSinistra", (args, ctx) => {
          esigiNumeroArgomenti(args, 1, 1, "agente.giraSinistra", "a.giraSinistra(30)", ctx);
          esigiAgenteVivo(dati, "giraSinistra", ctx);
          const g = esigiNumero(args[0], "agente.giraSinistra", 1, ctx);
          dati.direzione = normalizzaAngolo(dati.direzione - g);
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
      [
        "impostaDirezione",
        fnNativa("Agente.impostaDirezione", (args, ctx) => {
          esigiNumeroArgomenti(
            args,
            1,
            1,
            "agente.impostaDirezione",
            "a.impostaDirezione(90)",
            ctx,
          );
          esigiAgenteVivo(dati, "impostaDirezione", ctx);
          const g = esigiNumero(args[0], "agente.impostaDirezione", 1, ctx);
          dati.direzione = normalizzaAngolo(g);
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
      [
        "orientaVerso",
        fnNativa("Agente.orientaVerso", (args, ctx) => {
          esigiNumeroArgomenti(args, 1, 1, "agente.orientaVerso", "a.orientaVerso(vicino)", ctx);
          esigiAgenteVivo(dati, "orientaVerso", ctx);
          const coord = estraiCoordinateBersaglio(args[0], "orientaVerso", ctx);
          dati.direzione = angoloVerso(stato, dati.x, dati.y, coord.x, coord.y);
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
      [
        "vaiA",
        fnNativa("Agente.vaiA", (args, ctx) => {
          esigiNumeroArgomenti(args, 2, 2, "agente.vaiA", "a.vaiA(15, 15)", ctx);
          esigiAgenteVivo(dati, "vaiA", ctx);
          const x = esigiNumero(args[0], "agente.vaiA", 1, ctx);
          const y = esigiNumero(args[1], "agente.vaiA", 2, ctx);
          spostaAgenteA(stato, dati, x, y);
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
      [
        "impostaColore",
        fnNativa("Agente.impostaColore", (args, ctx) => {
          esigiAgenteVivo(dati, "impostaColore", ctx);
          dati.colore = risolviColore(args, "agente.impostaColore", ctx);
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
      [
        "impostaDimensione",
        fnNativa("Agente.impostaDimensione", (args, ctx) => {
          esigiNumeroArgomenti(
            args,
            1,
            1,
            "agente.impostaDimensione",
            "a.impostaDimensione(1.5)",
            ctx,
          );
          esigiAgenteVivo(dati, "impostaDimensione", ctx);
          const fattore = esigiNumero(args[0], "agente.impostaDimensione", 1, ctx);
          if (fattore <= 0) {
            ctx.lanciaErrore(
              "AGE009",
              "La dimensione di un agente deve essere maggiore di 0.",
              "Passa un fattore positivo, ad esempio a.impostaDimensione(1.2).",
            );
          }
          dati.dimensione = fattore;
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
      [
        "impostaForma",
        fnNativa("Agente.impostaForma", (args, ctx) => {
          esigiNumeroArgomenti(args, 1, 1, "agente.impostaForma", 'a.impostaForma("cerchio")', ctx);
          esigiAgenteVivo(dati, "impostaForma", ctx);
          const forma = esigiTesto(args[0], "agente.impostaForma", 1, ctx).trim().toLowerCase();
          if (!FORME_AGENTE.includes(forma as FormaAgente)) {
            const simile = suggerisciSimile(forma, FORME_AGENTE);
            ctx.lanciaErrore(
              "AGE006",
              `La forma '${forma}' non è riconosciuta.${simile ? ` Forse intendevi '${simile}'?` : ""}`,
              'Usa una delle forme disponibili: "freccia", "cerchio", "quadrato" o "triangolo".',
            );
          }
          dati.forma = forma as FormaAgente;
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
      [
        "pennaGiu",
        fnNativa("Agente.pennaGiu", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "agente.pennaGiu", "a.pennaGiu()", ctx);
          esigiAgenteVivo(dati, "pennaGiu", ctx);
          dati.pennaGiu = true;
          return VALORE_VUOTO;
        }),
      ],
      [
        "pennaSu",
        fnNativa("Agente.pennaSu", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "agente.pennaSu", "a.pennaSu()", ctx);
          esigiAgenteVivo(dati, "pennaSu", ctx);
          dati.pennaGiu = false;
          return VALORE_VUOTO;
        }),
      ],
      [
        "cellaSotto",
        fnNativa("Agente.cellaSotto", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "agente.cellaSotto", "a.cellaSotto()", ctx);
          esigiAgenteVivo(dati, "cellaSotto", ctx);
          const cella = ottieniCella(stato, dati.x, dati.y);
          if (!cella) {
            return ctx.lanciaErrore(
              "AGE005",
              "Nessuna cella trovata nella posizione corrente dell'agente.",
              "Verifica che l'agente si trovi dentro i confini del mondo.",
            );
          }
          return creaValoreCella(cella);
        }),
      ],
      [
        "cellaDavanti",
        fnNativa("Agente.cellaDavanti", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 1, "agente.cellaDavanti", "a.cellaDavanti(1)", ctx);
          esigiAgenteVivo(dati, "cellaDavanti", ctx);
          const dist = args.length === 1 ? esigiNumero(args[0], "agente.cellaDavanti", 1, ctx) : 1;
          const rad = (dati.direzione * Math.PI) / 180;
          const tx = dati.x + Math.cos(rad) * dist;
          const ty = dati.y + Math.sin(rad) * dist;
          const cella = ottieniCella(stato, tx, ty);
          if (!cella) {
            return ctx.lanciaErrore(
              "AGE005",
              `La cella davanti a distanza ${dist} è fuori dai confini del mondo ${stato.larghezza} × ${stato.altezza}.`,
              "Riduci la distanza, cambia direzione oppure usa toroidale: vero.",
            );
          }
          return creaValoreCella(cella);
        }),
      ],
      [
        "vicini",
        fnNativa("Agente.vicini", (args, ctx) => {
          esigiNumeroArgomenti(args, 1, 2, "agente.vicini", 'a.vicini(3, "pecora")', ctx);
          esigiAgenteVivo(dati, "vicini", ctx);
          const raggio = esigiNumero(args[0], "agente.vicini", 1, ctx);
          if (raggio < 0) {
            ctx.lanciaErrore(
              "AGE009",
              "Il raggio di 'vicini' non può essere negativo.",
              "Passa un numero maggiore o uguale a 0 (es. a.vicini(2)).",
            );
          }
          const filtroSpecie =
            args.length === 2 ? esigiTesto(args[1], "agente.vicini", 2, ctx) : null;
          const trovati = stato.agenti.filter((altro) => {
            if (!altro.vivo || altro === dati) return false;
            if (filtroSpecie !== null && altro.specie !== filtroSpecie) return false;
            return distanzaMondo(stato, dati.x, dati.y, altro.x, altro.y) <= raggio;
          });
          return valoreLista(trovati.map(creaValoreAgente));
        }),
      ],
      [
        "distanzaDa",
        fnNativa("Agente.distanzaDa", (args, ctx) => {
          esigiNumeroArgomenti(args, 1, 1, "agente.distanzaDa", "a.distanzaDa(altro)", ctx);
          esigiAgenteVivo(dati, "distanzaDa", ctx);
          const coord = estraiCoordinateBersaglio(args[0], "distanzaDa", ctx);
          return valoreNumero(distanzaMondo(stato, dati.x, dati.y, coord.x, coord.y));
        }),
      ],
      [
        "riproduci",
        fnNativa("Agente.riproduci", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 1, "agente.riproduci", "a.riproduci((f) => { ... })", ctx);
          esigiAgenteVivo(dati, "riproduci", ctx);
          if (stato.agenti.length >= MAX_AGENTI_VIVI) {
            ctx.lanciaErrore(
              "AGE003",
              `Il numero massimo di ${MAX_AGENTI_VIVI} agenti vivi nel mondo è stato raggiunto.`,
              "Limita la riproduzione oppure elimina gli agenti non più necessari con .elimina().",
            );
          }
          const figlio = creaNuovoAgente(stato, dati.specie, dati);
          const valFiglio = creaValoreAgente(figlio);
          if (args.length === 1) {
            const init = esigiFunzione(args[0], "agente.riproduci", ctx);
            ctx.invocaFunzione(init, [valFiglio], ctx.intervallo);
          }
          notificaDriverAgenti(stato);
          return valFiglio;
        }),
      ],
      [
        "elimina",
        fnNativa("Agente.elimina", (args, ctx) => {
          esigiNumeroArgomenti(args, 0, 0, "agente.elimina", "a.elimina()", ctx);
          rimuoviAgente(stato, dati);
          notificaDriverAgenti(stato);
          return VALORE_VUOTO;
        }),
      ],
    ]);

    const ogg = valoreOggetto(campi);
    agentiDaOggetto.set(ogg, dati);
    return ogg;
  };

  const campi = new Map<string, ValoreCalvino>([
    [
      "creaMondo",
      fnNativa("Agenti.creaMondo", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          2,
          3,
          "Agenti.creaMondo",
          "Agenti.creaMondo(30, 30)",
          ctx,
        );
        const larghezza = esigiNumero(args[0], "Agenti.creaMondo", 1, ctx);
        const altezza = esigiNumero(args[1], "Agenti.creaMondo", 2, ctx);

        if (
          !Number.isInteger(larghezza) ||
          !Number.isInteger(altezza) ||
          larghezza < 1 ||
          altezza < 1 ||
          larghezza > DIMENSIONE_MAX_MONDO ||
          altezza > DIMENSIONE_MAX_MONDO
        ) {
          ctx.lanciaErrore(
            "AGE002",
            `Le dimensioni del mondo (${larghezza} × ${altezza}) non sono valide.`,
            `Usa numeri interi tra 1 e ${DIMENSIONE_MAX_MONDO} per larghezza e altezza del mondo.`,
          );
        }

        let toroidale = true;
        let dimensioneCella = calcolaDimensioneCellaPredefinita(larghezza, altezza);
        let sfondo = COLORI_ITALIANI.nero;

        if (args.length === 3) {
          const opz = args[2];
          if (opz.genere !== "oggetto") {
            return ctx.lanciaErrore(
              "ESE006",
              "Il terzo argomento di 'Agenti.creaMondo' deve essere un oggetto di opzioni (es. { toroidale: vero }).",
              'Scrivi ad esempio Agenti.creaMondo(30, 30, { toroidale: falso, sfondo: "nero" }).',
            );
          }

          const torVal = opz.proprieta.get("toroidale");
          if (torVal !== undefined) {
            toroidale = esigiBooleano(torVal, "Agenti.creaMondo (toroidale)", 3, ctx);
          }

          const dimVal = opz.proprieta.get("dimensioneCella");
          if (dimVal !== undefined) {
            dimensioneCella = esigiNumero(dimVal, "Agenti.creaMondo (dimensioneCella)", 3, ctx);
            if (dimensioneCella < DIMENSIONE_CELLA_MIN || dimensioneCella > DIMENSIONE_CELLA_MAX) {
              ctx.lanciaErrore(
                "AGE002",
                `La dimensione cella (${dimensioneCella}) deve essere compresa tra ${DIMENSIONE_CELLA_MIN} e ${DIMENSIONE_CELLA_MAX} pixel.`,
                "Imposta dimensioneCella tra 4 e 40 oppure omettila per il calcolo automatico.",
              );
            }
          }

          const sfVal = opz.proprieta.get("sfondo");
          if (sfVal !== undefined) {
            sfondo = risolviColore([sfVal], "Agenti.creaMondo (sfondo)", ctx);
          }
        }

        inizializzaMondo(stato, larghezza, altezza, {
          toroidale,
          dimensioneCella,
          sfondo,
        });
        return VALORE_VUOTO;
      }),
    ],
    [
      "larghezzaMondo",
      fnNativa("Agenti.larghezzaMondo", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Agenti.larghezzaMondo", "Agenti.larghezzaMondo()", ctx);
        esigiMondoCreato(stato, "Agenti.larghezzaMondo", ctx);
        return valoreNumero(stato.larghezza);
      }),
    ],
    [
      "altezzaMondo",
      fnNativa("Agenti.altezzaMondo", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Agenti.altezzaMondo", "Agenti.altezzaMondo()", ctx);
        esigiMondoCreato(stato, "Agenti.altezzaMondo", ctx);
        return valoreNumero(stato.altezza);
      }),
    ],
    [
      "passo",
      fnNativa("Agenti.passo", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Agenti.passo", "Agenti.passo()", ctx);
        esigiMondoCreato(stato, "Agenti.passo", ctx);
        return valoreNumero(stato.passo);
      }),
    ],
    [
      "pulisciTracce",
      fnNativa("Agenti.pulisciTracce", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Agenti.pulisciTracce", "Agenti.pulisciTracce()", ctx);
        esigiMondoCreato(stato, "Agenti.pulisciTracce", ctx);
        stato.tracce = [];
        notificaDriverAgenti(stato);
        return VALORE_VUOTO;
      }),
    ],
    [
      "azzeraMondo",
      fnNativa("Agenti.azzeraMondo", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Agenti.azzeraMondo", "Agenti.azzeraMondo()", ctx);
        esigiMondoCreato(stato, "Agenti.azzeraMondo", ctx);
        azzeraContenutoMondo(stato);
        return VALORE_VUOTO;
      }),
    ],
    [
      "crea",
      fnNativa("Agenti.crea", (args, ctx) => {
        esigiNumeroArgomenti(args, 1, 3, "Agenti.crea", 'Agenti.crea(20, "formica")', ctx);
        esigiMondoCreato(stato, "Agenti.crea", ctx);
        const quantita = esigiNumero(args[0], "Agenti.crea", 1, ctx);
        if (!Number.isInteger(quantita) || quantita < 0) {
          ctx.lanciaErrore(
            "AGE009",
            `La quantità di agenti da creare (${quantita}) deve essere un numero intero maggiore o uguale a 0.`,
            "Passa un numero intero non negativo, ad esempio Agenti.crea(20).",
          );
        }
        if (stato.agenti.length + quantita > MAX_AGENTI_VIVI) {
          ctx.lanciaErrore(
            "AGE003",
            `Il numero massimo di ${MAX_AGENTI_VIVI} agenti vivi nel mondo è stato raggiunto.`,
            "Riduci la quantità di agenti creati o elimina quelli non più necessari con .elimina().",
          );
        }

        let specie = "agente";
        let initFn: ValoreFunzioneUtente | ValoreFunzioneNativa | null = null;

        if (args.length === 2) {
          if (args[1].genere === "testo") {
            specie = args[1].valore.trim() || "agente";
          } else if (
            args[1].genere === "funzioneUtente" ||
            args[1].genere === "funzioneNativa"
          ) {
            initFn = args[1];
          } else {
            ctx.lanciaErrore(
              "ESE006",
              `Il secondo argomento di 'Agenti.crea' deve essere un nome di specie (testo) oppure una funzione di inizializzazione.`,
              'Scrivi ad esempio Agenti.crea(10, "formica") oppure Agenti.crea(10, (a) => { ... }).',
            );
          }
        } else if (args.length === 3) {
          specie = esigiTesto(args[1], "Agenti.crea", 2, ctx).trim() || "agente";
          initFn = esigiFunzione(args[2], "Agenti.crea", ctx);
        }

        const creati: ValoreOggetto[] = [];
        for (let i = 0; i < quantita; i += 1) {
          const dati = creaNuovoAgente(stato, specie);
          const val = creaValoreAgente(dati);
          creati.push(val);
          if (initFn) {
            ctx.invocaFunzione(initFn, [val], ctx.intervallo);
          }
        }

        notificaDriverAgenti(stato);
        return valoreLista(creati);
      }),
    ],
    [
      "tutti",
      fnNativa("Agenti.tutti", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Agenti.tutti", "Agenti.tutti()", ctx);
        esigiMondoCreato(stato, "Agenti.tutti", ctx);
        return valoreLista(stato.agenti.filter((a) => a.vivo).map(creaValoreAgente));
      }),
    ],
    [
      "specie",
      fnNativa("Agenti.specie", (args, ctx) => {
        esigiNumeroArgomenti(args, 1, 1, "Agenti.specie", 'Agenti.specie("pecora")', ctx);
        esigiMondoCreato(stato, "Agenti.specie", ctx);
        const nome = esigiTesto(args[0], "Agenti.specie", 1, ctx);
        return valoreLista(
          stato.agenti
            .filter((a) => a.vivo && a.specie === nome)
            .map(creaValoreAgente),
        );
      }),
    ],
    [
      "conta",
      fnNativa("Agenti.conta", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 1, "Agenti.conta", "Agenti.conta()", ctx);
        esigiMondoCreato(stato, "Agenti.conta", ctx);
        if (args.length === 0) {
          return valoreNumero(stato.agenti.filter((a) => a.vivo).length);
        }
        const nome = esigiTesto(args[0], "Agenti.conta", 1, ctx);
        return valoreNumero(
          stato.agenti.filter((a) => a.vivo && a.specie === nome).length,
        );
      }),
    ],
    [
      "chiedi",
      fnNativa("Agenti.chiedi", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          2,
          2,
          "Agenti.chiedi",
          "Agenti.chiedi(Agenti.tutti(), (a) => { a.avanza(1) })",
          ctx,
        );
        esigiMondoCreato(stato, "Agenti.chiedi", ctx);
        const insieme = args[0];
        if (insieme.genere !== "lista") {
          return ctx.lanciaErrore(
            "AGE010",
            `Il primo argomento di 'Agenti.chiedi' deve essere una lista di agenti o celle, ma ha ricevuto '${tipoDiValore(insieme)}'.`,
            "Passa una lista ottenuta da Agenti.tutti(), Agenti.specie(...), Agenti.celle() o a.vicini(...).",
          );
        }
        const azione = esigiFunzione(args[1], "Agenti.chiedi", ctx);
        const ordineCasuale = stato.generatore.mescola(insieme.elementi);

        for (const elem of ordineCasuale) {
          if (elem.genere === "oggetto") {
            const datiAgente = agentiDaOggetto.get(elem);
            if (datiAgente && !datiAgente.vivo) {
              continue;
            }
          }
          ctx.invocaFunzione(azione, [elem], ctx.intervallo);
        }
        return VALORE_VUOTO;
      }),
    ],
    [
      "celle",
      fnNativa("Agenti.celle", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Agenti.celle", "Agenti.celle()", ctx);
        esigiMondoCreato(stato, "Agenti.celle", ctx);
        return valoreLista(stato.celle.map(creaValoreCella));
      }),
    ],
    [
      "cella",
      fnNativa("Agenti.cella", (args, ctx) => {
        esigiNumeroArgomenti(args, 2, 2, "Agenti.cella", "Agenti.cella(10, 10)", ctx);
        esigiMondoCreato(stato, "Agenti.cella", ctx);
        const x = esigiNumero(args[0], "Agenti.cella", 1, ctx);
        const y = esigiNumero(args[1], "Agenti.cella", 2, ctx);
        const cella = ottieniCella(stato, x, y);
        if (!cella) {
          return ctx.lanciaErrore(
            "AGE005",
            `Le coordinate cella (${x}, ${y}) sono fuori dal mondo ${stato.larghezza} × ${stato.altezza}.`,
            `Usa coordinate tra 0 e ${stato.larghezza - 1} (x) e tra 0 e ${stato.altezza - 1} (y), oppure attiva toroidale: vero.`,
          );
        }
        return creaValoreCella(cella);
      }),
    ],
    [
      "diffondi",
      fnNativa("Agenti.diffondi", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          2,
          2,
          "Agenti.diffondi",
          'Agenti.diffondi("feromone", 0.5)',
          ctx,
        );
        esigiMondoCreato(stato, "Agenti.diffondi", ctx);
        const chiave = esigiTesto(args[0], "Agenti.diffondi", 1, ctx);
        const tasso = esigiNumero(args[1], "Agenti.diffondi", 2, ctx);
        if (tasso < 0 || tasso > 1) {
          ctx.lanciaErrore(
            "AGE008",
            `Il tasso di diffusione (${tasso}) deve essere compreso tra 0 e 1.`,
            "Usa un valore tra 0 e 1, ad esempio Agenti.diffondi(\"feromone\", 0.5).",
          );
        }
        diffondiProprieta(stato, chiave, tasso);
        return VALORE_VUOTO;
      }),
    ],
    [
      "evapora",
      fnNativa("Agenti.evapora", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          2,
          2,
          "Agenti.evapora",
          'Agenti.evapora("feromone", 0.1)',
          ctx,
        );
        esigiMondoCreato(stato, "Agenti.evapora", ctx);
        const chiave = esigiTesto(args[0], "Agenti.evapora", 1, ctx);
        const fattore = esigiNumero(args[1], "Agenti.evapora", 2, ctx);
        if (fattore < 0 || fattore > 1) {
          ctx.lanciaErrore(
            "AGE008",
            `Il fattore di evaporazione (${fattore}) deve essere compreso tra 0 e 1.`,
            "Usa un valore tra 0 e 1, ad esempio Agenti.evapora(\"feromone\", 0.1).",
          );
        }
        evaporaProprieta(stato, chiave, fattore);
        return VALORE_VUOTO;
      }),
    ],
    [
      "adOgniPasso",
      fnNativa("Agenti.adOgniPasso", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          1,
          1,
          "Agenti.adOgniPasso",
          "Agenti.adOgniPasso(() => { ... })",
          ctx,
        );
        esigiMondoCreato(stato, "Agenti.adOgniPasso", ctx);
        const fn = esigiFunzione(args[0], "Agenti.adOgniPasso", ctx);
        stato.fnPasso = {
          fn,
          sorgente: stato.sorgenteCorrente,
          intervallo: ctx.intervallo,
        };
        stato.simulazioneAttiva = true;
        notificaDriverAgenti(stato);
        stato.driver?.impostaCiclo(true, stato.passiAlSecondo);
        return VALORE_VUOTO;
      }),
    ],
    [
      "eseguiPasso",
      fnNativa("Agenti.eseguiPasso", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Agenti.eseguiPasso", "Agenti.eseguiPasso()", ctx);
        esigiMondoCreato(stato, "Agenti.eseguiPasso", ctx);
        stato.passo += 1;
        if (stato.fnPasso) {
          ctx.invocaFunzione(stato.fnPasso.fn, [], ctx.intervallo);
        }
        notificaDriverAgenti(stato);
        return VALORE_VUOTO;
      }),
    ],
    [
      "eseguiPassi",
      fnNativa("Agenti.eseguiPassi", (args, ctx) => {
        esigiNumeroArgomenti(args, 1, 1, "Agenti.eseguiPassi", "Agenti.eseguiPassi(20)", ctx);
        esigiMondoCreato(stato, "Agenti.eseguiPassi", ctx);
        const n = esigiNumero(args[0], "Agenti.eseguiPassi", 1, ctx);
        if (!Number.isInteger(n) || n < 0) {
          ctx.lanciaErrore(
            "AGE008",
            `Il numero di passi (${n}) deve essere un numero intero maggiore o uguale a 0.`,
            "Passa un numero intero non negativo, ad esempio Agenti.eseguiPassi(50).",
          );
        }
        for (let i = 0; i < n; i += 1) {
          stato.passo += 1;
          if (stato.fnPasso) {
            ctx.invocaFunzione(stato.fnPasso.fn, [], ctx.intervallo);
          }
        }
        notificaDriverAgenti(stato);
        return VALORE_VUOTO;
      }),
    ],
    [
      "passiAlSecondo",
      fnNativa("Agenti.passiAlSecondo", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          1,
          1,
          "Agenti.passiAlSecondo",
          "Agenti.passiAlSecondo(20)",
          ctx,
        );
        esigiMondoCreato(stato, "Agenti.passiAlSecondo", ctx);
        const pps = esigiNumero(args[0], "Agenti.passiAlSecondo", 1, ctx);
        if (pps < PPS_MINIMO || pps > PPS_MASSIMO) {
          ctx.lanciaErrore(
            "AGE008",
            `La velocità di simulazione (${pps}) deve essere compresa tra ${PPS_MINIMO} e ${PPS_MASSIMO} passi al secondo.`,
            "Usa un valore tra 1 e 60, ad esempio Agenti.passiAlSecondo(15).",
          );
        }
        stato.passiAlSecondo = pps;
        stato.driver?.impostaPassiAlSecondo(pps);
        return VALORE_VUOTO;
      }),
    ],
    [
      "ferma",
      fnNativa("Agenti.ferma", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Agenti.ferma", "Agenti.ferma()", ctx);
        esigiMondoCreato(stato, "Agenti.ferma", ctx);
        stato.simulazioneAttiva = false;
        stato.driver?.ferma();
        notificaDriverAgenti(stato);
        return VALORE_VUOTO;
      }),
    ],
    [
      "riprendi",
      fnNativa("Agenti.riprendi", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Agenti.riprendi", "Agenti.riprendi()", ctx);
        esigiMondoCreato(stato, "Agenti.riprendi", ctx);
        if (stato.fnPasso) {
          stato.simulazioneAttiva = true;
          stato.driver?.riprendi();
          notificaDriverAgenti(stato);
        }
        return VALORE_VUOTO;
      }),
    ],
    [
      "semeCasuale",
      fnNativa("Agenti.semeCasuale", (args, ctx) => {
        esigiNumeroArgomenti(args, 1, 1, "Agenti.semeCasuale", "Agenti.semeCasuale(42)", ctx);
        const seme = esigiNumero(args[0], "Agenti.semeCasuale", 1, ctx);
        stato.generatore.impostaSeme(seme);
        return VALORE_VUOTO;
      }),
    ],
    [
      "casualeTra",
      fnNativa("Agenti.casualeTra", (args, ctx) => {
        esigiNumeroArgomenti(args, 2, 2, "Agenti.casualeTra", "Agenti.casualeTra(-30, 30)", ctx);
        const min = esigiNumero(args[0], "Agenti.casualeTra", 1, ctx);
        const max = esigiNumero(args[1], "Agenti.casualeTra", 2, ctx);
        if (min > max) {
          ctx.lanciaErrore(
            "AGE009",
            `In 'Agenti.casualeTra', il minimo (${min}) non può essere maggiore del massimo (${max}).`,
            "Inverti i due estremi così che il primo sia minore o uguale al secondo.",
          );
        }
        return valoreNumero(stato.generatore.tra(min, max));
      }),
    ],
    [
      "interoCasuale",
      fnNativa("Agenti.interoCasuale", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          2,
          2,
          "Agenti.interoCasuale",
          "Agenti.interoCasuale(1, 6)",
          ctx,
        );
        const min = esigiNumero(args[0], "Agenti.interoCasuale", 1, ctx);
        const max = esigiNumero(args[1], "Agenti.interoCasuale", 2, ctx);
        if (!Number.isInteger(min) || !Number.isInteger(max) || min > max) {
          ctx.lanciaErrore(
            "AGE009",
            `In 'Agenti.interoCasuale', i limiti (${min}, ${max}) devono essere numeri interi con minimo <= massimo.`,
            "Scrivi ad esempio Agenti.interoCasuale(1, 6).",
          );
        }
        return valoreNumero(stato.generatore.intero(min, max));
      }),
    ],
    [
      "scegliCasuale",
      fnNativa("Agenti.scegliCasuale", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          1,
          1,
          "Agenti.scegliCasuale",
          'Agenti.scegliCasuale(["rosso", "blu"])',
          ctx,
        );
        const lista = args[0];
        if (lista.genere !== "lista") {
          return ctx.lanciaErrore(
            "ESE006",
            `'Agenti.scegliCasuale' attende una lista, ma ha ricevuto '${tipoDiValore(lista)}'.`,
            "Passa una lista non vuota, ad esempio Agenti.scegliCasuale([1, 2, 3]).",
          );
        }
        if (lista.elementi.length === 0) {
          ctx.lanciaErrore(
            "AGE007",
            "Non posso scegliere un elemento casuale da una lista vuota.",
            "Controlla prima che la lista abbia almeno un elemento (lista.lunghezza > 0).",
          );
        }
        const idx = stato.generatore.intero(0, lista.elementi.length - 1);
        return lista.elementi[idx];
      }),
    ],
  ]);

  return valoreOggetto(campi);
}
