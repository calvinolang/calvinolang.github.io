import { creaOggettoAgenti } from "../agenti/libreriaAgenti.js";
import { creaStatoMondoAgenti } from "../agenti/mondo.js";
import type { StatoMondoAgenti } from "../agenti/tipiAgenti.js";
import { suggerisciSimile } from "../diagnostica/suggerimenti.js";
import { creaOggettoGrafica } from "../grafica/libreriaGrafica.js";
import { creaStatoTelaNucleo, type StatoTelaNucleo } from "../grafica/tipiGrafica.js";
import { AmbienteValori } from "./ambiente.js";
import {
  VALORE_NULLO,
  VALORE_VUOTO,
  eNumeroFinito,
  formattaValore,
  tipoDiValore,
  uguaglianzaStretta,
  valoreBooleano,
  valoreLista,
  valoreNumero,
  valoreOggetto,
  valoreTesto,
  type ContestoChiamataNativa,
  type ValoreCalvino,
  type ValoreFunzioneNativa,
  type ValoreFunzioneUtente,
  type ValoreLista,
  type ValoreTesto,
} from "./valori.js";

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
  if (!val || val.genere !== "numero") {
    ctx.lanciaErrore(
      "ESE006",
      `La funzione '${nomeFunzione}' attende un numero come argomento ${posizione}, ma ha ricevuto '${val ? tipoDiValore(val) : "vuoto"}'.`,
      `Passa un valore numerico a '${nomeFunzione}'.`,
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

function esigiFunzione(
  val: ValoreCalvino | undefined,
  nomeMetodo: string,
  ctx: ContestoChiamataNativa,
): ValoreFunzioneUtente | ValoreFunzioneNativa {
  if (!val || (val.genere !== "funzioneUtente" && val.genere !== "funzioneNativa")) {
    ctx.lanciaErrore(
      "ESE006",
      `Il metodo '.${nomeMetodo}()' richiede una funzione come argomento.`,
      `Passa una funzione o una funzione freccia (es. .${nomeMetodo}((x) => ...)).`,
    );
  }
  return val;
}

function verificaRisultatoNumerico(
  n: number,
  nomeFunzione: string,
  suggerimento: string,
  ctx: ContestoChiamataNativa,
): ValoreCalvino {
  if (!eNumeroFinito(n)) {
    ctx.lanciaErrore(
      "ESE009",
      `L'operazione '${nomeFunzione}' ha prodotto un risultato matematico non definito o infinito.`,
      suggerimento,
    );
  }
  return valoreNumero(n);
}

export function creaAmbienteValoriBase(
  statoGrafico?: StatoTelaNucleo,
  statoAgenti?: StatoMondoAgenti,
): AmbienteValori {
  const amb = new AmbienteValori();

  amb.definisci(
    "stampa",
    fnNativa("stampa", (argomenti, ctx) => {
      const riga = argomenti.map((a) => formattaValore(a, "stampa")).join(" ");
      ctx.stampaRiga(riga);
      return VALORE_VUOTO;
    }),
    false,
    true,
    true,
  );

  amb.definisci(
    "inTesto",
    fnNativa("inTesto", (argomenti, ctx) => {
      if (argomenti.length !== 1) {
        ctx.lanciaErrore(
          "ESE006",
          `'inTesto' attende 1 argomento, ma ne hai passati ${argomenti.length}.`,
          "Chiama inTesto(valore) passando un solo valore.",
        );
      }
      return valoreTesto(formattaValore(argomenti[0], "stampa"));
    }),
    false,
    true,
    true,
  );

  amb.definisci(
    "inNumero",
    fnNativa("inNumero", (argomenti, ctx) => {
      if (argomenti.length !== 1) {
        ctx.lanciaErrore(
          "ESE006",
          `'inNumero' attende 1 argomento, ma ne hai passati ${argomenti.length}.`,
          "Chiama inNumero(valore) passando un solo valore.",
        );
      }
      const v = argomenti[0];
      if (v.genere === "numero") return v;
      if (v.genere === "booleano") return valoreNumero(v.valore ? 1 : 0);
      if (v.genere === "testo") {
        const pulito = v.valore.trim();
        if (pulito.length === 0) {
          ctx.lanciaErrore(
            "ESE006",
            "Non posso convertire un testo vuoto in numero.",
            'Passa un testo che contenga un numero valido (es. inNumero("42")).',
          );
        }
        const n = Number(pulito);
        if (!eNumeroFinito(n)) {
          ctx.lanciaErrore(
            "ESE006",
            `Non posso convertire il testo "${v.valore}" in un numero.`,
            'Controlla che il testo contenga solo cifre (e al massimo un punto decimale, es. "3.14").',
          );
        }
        return valoreNumero(n);
      }
      return ctx.lanciaErrore(
        "ESE006",
        `Non posso convertire un valore di tipo '${tipoDiValore(v)}' in numero.`,
        "Puoi usare 'inNumero' su numeri, testi numerici o booleani.",
      );
    }),
    false,
    true,
    true,
  );

  amb.definisci(
    "inBooleano",
    fnNativa("inBooleano", (argomenti, ctx) => {
      if (argomenti.length !== 1) {
        return ctx.lanciaErrore(
          "ESE007",
          `'inBooleano' attende 1 argomento, ma ne hai passati ${argomenti.length}.`,
          "Chiama inBooleano(valore) passando un solo valore.",
        );
      }
      const v = argomenti[0];
      if (v.genere === "booleano") return v;
      if (v.genere === "numero") return valoreBooleano(v.valore !== 0);
      if (v.genere === "nullo") return valoreBooleano(false);
      if (v.genere === "testo") {
        const pulito = v.valore.trim().toLocaleLowerCase("it-IT");
        if (pulito === "vero") return valoreBooleano(true);
        if (pulito === "falso") return valoreBooleano(false);
        return ctx.lanciaErrore(
          "ESE007",
          `Non posso convertire il testo "${v.valore}" in booleano.`,
          'Usa "vero" oppure "falso", oppure un numero (0 per falso, diverso da 0 per vero).',
        );
      }
      return ctx.lanciaErrore(
        "ESE007",
        `Non posso convertire un valore di tipo '${tipoDiValore(v)}' in booleano.`,
        "Usa un valore booleano, un numero, 'nullo' oppure i testi \"vero\"/\"falso\".",
      );
    }),
    false,
    true,
    true,
  );

  amb.definisci(
    "chiavi",
    fnNativa("chiavi", (argomenti, ctx) => {
      const ogg = argomenti[0];
      if (!ogg || ogg.genere !== "oggetto") {
        return ctx.lanciaErrore(
          "ESE006",
          `La funzione 'chiavi' richiede un oggetto, ma ha ricevuto '${ogg ? tipoDiValore(ogg) : "vuoto"}'.`,
          "Passa un oggetto semplice, ad esempio chiavi({ a: 1, b: 2 }).",
        );
      }
      const risultato = [...ogg.proprieta.keys()].map((k) => valoreTesto(k));
      return valoreLista(risultato);
    }),
    false,
    true,
    true,
  );

  amb.definisci(
    "valori",
    fnNativa("valori", (argomenti, ctx) => {
      const ogg = argomenti[0];
      if (!ogg || ogg.genere !== "oggetto") {
        return ctx.lanciaErrore(
          "ESE006",
          `La funzione 'valori' richiede un oggetto, ma ha ricevuto '${ogg ? tipoDiValore(ogg) : "vuoto"}'.`,
          "Passa un oggetto semplice, ad esempio valori({ a: 1, b: 2 }).",
        );
      }
      return valoreLista([...ogg.proprieta.values()]);
    }),
    false,
    true,
    true,
  );

  amb.definisci(
    "intervallo",
    fnNativa("intervallo", (argomenti, ctx) => {
      if (argomenti.length < 2 || argomenti.length > 3) {
        ctx.lanciaErrore(
          "ESE008",
          `'intervallo' attende 2 o 3 argomenti (inizio, fine, passo?), ma ne hai passati ${argomenti.length}.`,
          "Scrivi ad esempio intervallo(1, 5) oppure intervallo(0, 10, 2).",
        );
      }
      const inizio = esigiNumero(argomenti[0], "intervallo", 1, ctx);
      const fine = esigiNumero(argomenti[1], "intervallo", 2, ctx);
      const passo =
        argomenti.length === 3
          ? esigiNumero(argomenti[2], "intervallo", 3, ctx)
          : inizio <= fine
            ? 1
            : -1;

      if (passo === 0) {
        ctx.lanciaErrore(
          "ESE008",
          "Il passo di 'intervallo' non può essere 0.",
          "Usa un passo positivo (es. 1, 2) per salire o negativo (es. -1) per scendere.",
        );
      }
      if ((inizio < fine && passo < 0) || (inizio > fine && passo > 0)) {
        ctx.lanciaErrore(
          "ESE008",
          `Il passo ${passo} non permette di raggiungere ${fine} partendo da ${inizio}.`,
          inizio < fine
            ? "Usa un passo positivo (es. intervallo(1, 5, 1))."
            : "Usa un passo negativo (es. intervallo(5, 1, -1)).",
        );
      }

      const elementi: ValoreCalvino[] = [];
      const LIMITE_ELEMENTI = 100_000;
      if (passo > 0) {
        for (let v = inizio; v <= fine; v += passo) {
          if (elementi.length >= LIMITE_ELEMENTI) {
            ctx.lanciaErrore(
              "ESE008",
              `L'intervallo supera il limite di sicurezza di ${LIMITE_ELEMENTI} elementi.`,
              "Riduci l'ampiezza dell'intervallo o aumenta il passo.",
            );
          }
          elementi.push(valoreNumero(v));
        }
      } else {
        for (let v = inizio; v >= fine; v += passo) {
          if (elementi.length >= LIMITE_ELEMENTI) {
            ctx.lanciaErrore(
              "ESE008",
              `L'intervallo supera il limite di sicurezza di ${LIMITE_ELEMENTI} elementi.`,
              "Riduci l'ampiezza dell'intervallo o aumenta il passo.",
            );
          }
          elementi.push(valoreNumero(v));
        }
      }
      return valoreLista(elementi);
    }),
    false,
    true,
    true,
  );

  // Oggetto Matematica
  const matematica = new Map<string, ValoreCalvino>([
    ["PI", valoreNumero(Math.PI)],
    ["E", valoreNumero(Math.E)],
    [
      "radice",
      fnNativa("Matematica.radice", (args, ctx) => {
        const x = esigiNumero(args[0], "Matematica.radice", 1, ctx);
        if (x < 0) {
          ctx.lanciaErrore(
            "ESE009",
            `Non posso calcolare la radice quadrata del numero negativo ${x}.`,
            "Passa un numero maggiore o uguale a 0 (oppure usa Matematica.assoluto(x)).",
          );
        }
        return valoreNumero(Math.sqrt(x));
      }),
    ],
    [
      "potenza",
      fnNativa("Matematica.potenza", (args, ctx) => {
        const base = esigiNumero(args[0], "Matematica.potenza", 1, ctx);
        const esp = esigiNumero(args[1], "Matematica.potenza", 2, ctx);
        return verificaRisultatoNumerico(
          Math.pow(base, esp),
          "Matematica.potenza",
          "Controlla base ed esponente affinché il risultato sia un numero reale finito.",
          ctx,
        );
      }),
    ],
    [
      "assoluto",
      fnNativa("Matematica.assoluto", (args, ctx) => {
        return valoreNumero(Math.abs(esigiNumero(args[0], "Matematica.assoluto", 1, ctx)));
      }),
    ],
    [
      "arrotonda",
      fnNativa("Matematica.arrotonda", (args, ctx) => {
        return valoreNumero(Math.round(esigiNumero(args[0], "Matematica.arrotonda", 1, ctx)));
      }),
    ],
    [
      "pavimento",
      fnNativa("Matematica.pavimento", (args, ctx) => {
        return valoreNumero(Math.floor(esigiNumero(args[0], "Matematica.pavimento", 1, ctx)));
      }),
    ],
    [
      "soffitto",
      fnNativa("Matematica.soffitto", (args, ctx) => {
        return valoreNumero(Math.ceil(esigiNumero(args[0], "Matematica.soffitto", 1, ctx)));
      }),
    ],
    [
      "minimo",
      fnNativa("Matematica.minimo", (args, ctx) => {
        if (args.length === 0) {
          ctx.lanciaErrore(
            "ESE006",
            "'Matematica.minimo' richiede almeno un numero.",
            "Passa uno o più numeri (es. Matematica.minimo(3, 7, 2)).",
          );
        }
        const nums = args.map((a, i) => esigiNumero(a, "Matematica.minimo", i + 1, ctx));
        return valoreNumero(Math.min(...nums));
      }),
    ],
    [
      "massimo",
      fnNativa("Matematica.massimo", (args, ctx) => {
        if (args.length === 0) {
          ctx.lanciaErrore(
            "ESE006",
            "'Matematica.massimo' richiede almeno un numero.",
            "Passa uno o più numeri (es. Matematica.massimo(3, 7, 2)).",
          );
        }
        const nums = args.map((a, i) => esigiNumero(a, "Matematica.massimo", i + 1, ctx));
        return valoreNumero(Math.max(...nums));
      }),
    ],
    [
      "seno",
      fnNativa("Matematica.seno", (args, ctx) => {
        return valoreNumero(Math.sin(esigiNumero(args[0], "Matematica.seno", 1, ctx)));
      }),
    ],
    [
      "coseno",
      fnNativa("Matematica.coseno", (args, ctx) => {
        return valoreNumero(Math.cos(esigiNumero(args[0], "Matematica.coseno", 1, ctx)));
      }),
    ],
    [
      "tangente",
      fnNativa("Matematica.tangente", (args, ctx) => {
        return verificaRisultatoNumerico(
          Math.tan(esigiNumero(args[0], "Matematica.tangente", 1, ctx)),
          "Matematica.tangente",
          "Controlla l'angolo passato a 'Matematica.tangente'.",
          ctx,
        );
      }),
    ],
    [
      "logaritmo",
      fnNativa("Matematica.logaritmo", (args, ctx) => {
        const x = esigiNumero(args[0], "Matematica.logaritmo", 1, ctx);
        if (x <= 0) {
          ctx.lanciaErrore(
            "ESE009",
            `Non posso calcolare il logaritmo di ${x}: il valore deve essere strettamente maggiore di 0.`,
            "Passa un numero positivo a Matematica.logaritmo(...).",
          );
        }
        return valoreNumero(Math.log(x));
      }),
    ],
    [
      "casuale",
      fnNativa("Matematica.casuale", () => {
        return valoreNumero(Math.random());
      }),
    ],
    [
      "divisioneIntera",
      fnNativa("Matematica.divisioneIntera", (args, ctx) => {
        const a = esigiNumero(args[0], "Matematica.divisioneIntera", 1, ctx);
        const b = esigiNumero(args[1], "Matematica.divisioneIntera", 2, ctx);
        if (b === 0) {
          ctx.lanciaErrore(
            "ESE001",
            "Non è possibile dividere per zero in 'Matematica.divisioneIntera'.",
            "Controlla che il secondo argomento (divisore) sia diverso da 0.",
          );
        }
        return valoreNumero(Math.trunc(a / b));
      }),
    ],
  ]);

  amb.definisci("Matematica", valoreOggetto(matematica), false, true, true);
  amb.definisci(
    "Grafica",
    creaOggettoGrafica(statoGrafico ?? creaStatoTelaNucleo()),
    false,
    true,
    true,
  );
  amb.definisci(
    "Agenti",
    creaOggettoAgenti(statoAgenti ?? creaStatoMondoAgenti()),
    false,
    true,
    true,
  );

  return amb;
}

const NOMI_PROPRIETA_TESTO = [
  "lunghezza",
  "maiuscolo",
  "minuscolo",
  "sottotesto",
  "posizioneDi",
  "sostituisci",
  "inverti",
  "dividi",
  "contiene",
  "pulisci",
];

export function ottieniProprietaTesto(
  testo: ValoreTesto,
  proprieta: string,
  lanciaErrore: ContestoChiamataNativa["lanciaErrore"],
): ValoreCalvino {
  const s = testo.valore;
  switch (proprieta) {
    case "lunghezza":
      return valoreNumero(s.length);
    case "maiuscolo":
      return fnNativa("testo.maiuscolo", () => valoreTesto(s.toLocaleUpperCase("it-IT")));
    case "minuscolo":
      return fnNativa("testo.minuscolo", () => valoreTesto(s.toLocaleLowerCase("it-IT")));
    case "sottotesto":
      return fnNativa("testo.sottotesto", (args, ctx) => {
        const inizio = esigiNumero(args[0], "sottotesto", 1, ctx);
        const fine = args.length >= 2 ? esigiNumero(args[1], "sottotesto", 2, ctx) : undefined;
        return valoreTesto(s.slice(inizio, fine));
      });
    case "posizioneDi":
      return fnNativa("testo.posizioneDi", (args, ctx) => {
        const cercato = esigiTesto(args[0], "posizioneDi", 1, ctx);
        return valoreNumero(s.indexOf(cercato));
      });
    case "sostituisci":
      return fnNativa("testo.sostituisci", (args, ctx) => {
        const vecchio = esigiTesto(args[0], "sostituisci", 1, ctx);
        const nuovo = esigiTesto(args[1], "sostituisci", 2, ctx);
        return valoreTesto(s.split(vecchio).join(nuovo));
      });
    case "inverti":
      return fnNativa("testo.inverti", () => valoreTesto([...s].reverse().join("")));
    case "dividi":
      return fnNativa("testo.dividi", (args, ctx) => {
        const sep = esigiTesto(args[0], "dividi", 1, ctx);
        return valoreLista(s.split(sep).map((p) => valoreTesto(p)));
      });
    case "contiene":
      return fnNativa("testo.contiene", (args, ctx) => {
        const sotto = esigiTesto(args[0], "contiene", 1, ctx);
        return valoreBooleano(s.includes(sotto));
      });
    case "pulisci":
      return fnNativa("testo.pulisci", () => valoreTesto(s.trim()));
    default: {
      const simile = suggerisciSimile(proprieta, NOMI_PROPRIETA_TESTO);
      lanciaErrore(
        "ESE003",
        `Il testo non ha la proprietà o il metodo '.${proprieta}'.`,
        simile
          ? `Forse intendevi '.${simile}'?`
          : `I metodi disponibili sui testi sono: ${NOMI_PROPRIETA_TESTO.join(", ")}.`,
      );
    }
  }
}

const NOMI_PROPRIETA_LISTA = [
  "lunghezza",
  "aggiungi",
  "rimuoviUltimo",
  "mappa",
  "filtra",
  "riduci",
  "perOgni",
  "trova",
  "contiene",
  "inverti",
  "ordina",
  "unisci",
  "fetta",
];

export function ottieniProprietaLista(
  lista: ValoreLista,
  proprieta: string,
  lanciaErrore: ContestoChiamataNativa["lanciaErrore"],
): ValoreCalvino {
  switch (proprieta) {
    case "lunghezza":
      return valoreNumero(lista.elementi.length);
    case "aggiungi":
      return fnNativa("lista.aggiungi", (args, ctx) => {
        if (args.length !== 1) {
          ctx.lanciaErrore(
            "ESE006",
            `'.aggiungi()' attende 1 elemento, ma ne hai passati ${args.length}.`,
            "Scrivi lista.aggiungi(elemento).",
          );
        }
        lista.elementi.push(args[0]);
        return VALORE_VUOTO;
      });
    case "rimuoviUltimo":
      return fnNativa("lista.rimuoviUltimo", (_args, ctx) => {
        if (lista.elementi.length === 0) {
          ctx.lanciaErrore(
            "ESE010",
            "Non posso rimuovere l'ultimo elemento da una lista vuota.",
            "Controlla prima che 'lista.lunghezza > 0'.",
          );
        }
        return lista.elementi.pop()!;
      });
    case "mappa":
      return fnNativa("lista.mappa", (args, ctx) => {
        const fn = esigiFunzione(args[0], "mappa", ctx);
        const risultato: ValoreCalvino[] = [];
        for (let i = 0; i < lista.elementi.length; i++) {
          risultato.push(
            ctx.invocaFunzione(fn, [lista.elementi[i], valoreNumero(i)], ctx.intervallo),
          );
        }
        return valoreLista(risultato);
      });
    case "filtra":
      return fnNativa("lista.filtra", (args, ctx) => {
        const fn = esigiFunzione(args[0], "filtra", ctx);
        const risultato: ValoreCalvino[] = [];
        for (let i = 0; i < lista.elementi.length; i++) {
          const esito = ctx.invocaFunzione(
            fn,
            [lista.elementi[i], valoreNumero(i)],
            ctx.intervallo,
          );
          if (esito.genere !== "booleano") {
            return ctx.lanciaErrore(
              "ESE006",
              `La funzione passata a '.filtra()' deve restituire un booleano ('vero' o 'falso'), ma ha restituito '${tipoDiValore(esito)}'.`,
              "Restituisci una condizione booleana (es. lista.filtra((x) => x > 0)).",
            );
          }
          if (esito.valore) {
            risultato.push(lista.elementi[i]);
          }
        }
        return valoreLista(risultato);
      });
    case "riduci":
      return fnNativa("lista.riduci", (args, ctx) => {
        const fn = esigiFunzione(args[0], "riduci", ctx);
        if (args.length < 2) {
          return ctx.lanciaErrore(
            "ESE006",
            "'.riduci(fn, iniziale)' richiede sia la funzione sia il valore iniziale.",
            "Scrivi ad esempio numeri.riduci((acc, x) => acc + x, 0).",
          );
        }
        let acc = args[1];
        for (let i = 0; i < lista.elementi.length; i++) {
          acc = ctx.invocaFunzione(fn, [acc, lista.elementi[i], valoreNumero(i)], ctx.intervallo);
        }
        return acc;
      });
    case "perOgni":
      return fnNativa("lista.perOgni", (args, ctx) => {
        const fn = esigiFunzione(args[0], "perOgni", ctx);
        for (let i = 0; i < lista.elementi.length; i++) {
          ctx.invocaFunzione(fn, [lista.elementi[i], valoreNumero(i)], ctx.intervallo);
        }
        return VALORE_VUOTO;
      });
    case "trova":
      return fnNativa("lista.trova", (args, ctx) => {
        const fn = esigiFunzione(args[0], "trova", ctx);
        for (let i = 0; i < lista.elementi.length; i++) {
          const esito = ctx.invocaFunzione(
            fn,
            [lista.elementi[i], valoreNumero(i)],
            ctx.intervallo,
          );
          if (esito.genere !== "booleano") {
            return ctx.lanciaErrore(
              "ESE006",
              `La funzione passata a '.trova()' deve restituire un booleano ('vero' o 'falso'), ma ha restituito '${tipoDiValore(esito)}'.`,
              "Restituisci una condizione booleana (es. lista.trova((x) => x > 10)).",
            );
          }
          if (esito.valore) {
            return lista.elementi[i];
          }
        }
        return VALORE_NULLO;
      });
    case "contiene":
      return fnNativa("lista.contiene", (args, ctx) => {
        if (args.length !== 1) {
          return ctx.lanciaErrore(
            "ESE006",
            `'.contiene()' attende 1 elemento, ma ne hai passati ${args.length}.`,
            "Scrivi lista.contiene(elemento).",
          );
        }
        const cercato = args[0];
        return valoreBooleano(lista.elementi.some((el) => uguaglianzaStretta(el, cercato)));
      });
    case "inverti":
      // Restituisce sempre una nuova lista senza modificare l'originale
      return fnNativa("lista.inverti", () => valoreLista([...lista.elementi].reverse()));
    case "ordina":
      // Restituisce sempre una nuova lista senza modificare l'originale
      return fnNativa("lista.ordina", (args, ctx) => {
        const copia = [...lista.elementi];
        if (copia.length <= 1) {
          return valoreLista(copia);
        }
        if (args.length >= 1) {
          const confronto = esigiFunzione(args[0], "ordina", ctx);
          copia.sort((a, b) => {
            const res = ctx.invocaFunzione(confronto, [a, b], ctx.intervallo);
            if (res.genere !== "numero") {
              return ctx.lanciaErrore(
                "ESE006",
                `La funzione di confronto in '.ordina()' deve restituire un 'numero', ma ha restituito '${tipoDiValore(res)}'.`,
                "Restituisci un numero negativo, 0 o positivo (es. (a, b) => a - b).",
              );
            }
            return res.valore;
          });
          return valoreLista(copia);
        }

        const tuttiNumeri = copia.every((el) => el.genere === "numero");
        if (tuttiNumeri) {
          copia.sort((a, b) => (a as { valore: number }).valore - (b as { valore: number }).valore);
          return valoreLista(copia);
        }
        const tuttiTesti = copia.every((el) => el.genere === "testo");
        if (tuttiTesti) {
          copia.sort((a, b) =>
            (a as { valore: string }).valore.localeCompare(
              (b as { valore: string }).valore,
              "it-IT",
            ),
          );
          return valoreLista(copia);
        }

        return ctx.lanciaErrore(
          "ESE006",
          "Non posso ordinare automaticamente una lista con tipi misti o non confrontabili.",
          "Fornisci una funzione di confronto esplicita (es. lista.ordina((a, b) => a.eta - b.eta)).",
        );
      });
    case "unisci":
      return fnNativa("lista.unisci", (args, ctx) => {
        const separatore =
          args.length >= 1 ? esigiTesto(args[0], "unisci", 1, ctx) : ",";
        const testo = lista.elementi.map((el) => formattaValore(el, "stampa")).join(separatore);
        return valoreTesto(testo);
      });
    case "fetta":
      return fnNativa("lista.fetta", (args, ctx) => {
        const inizio = esigiNumero(args[0], "fetta", 1, ctx);
        const fine = args.length >= 2 ? esigiNumero(args[1], "fetta", 2, ctx) : undefined;
        return valoreLista(lista.elementi.slice(inizio, fine));
      });
    default: {
      const simile = suggerisciSimile(proprieta, NOMI_PROPRIETA_LISTA);
      lanciaErrore(
        "ESE003",
        `La lista non ha la proprietà o il metodo '.${proprieta}'.`,
        simile
          ? `Forse intendevi '.${simile}'?`
          : `I metodi disponibili sulle liste sono: ${NOMI_PROPRIETA_LISTA.join(", ")}.`,
      );
    }
  }
}
