import { suggerisciSimile } from "../diagnostica/suggerimenti.js";
import {
  VALORE_VUOTO,
  eNumeroFinito,
  formattaValore,
  tipoDiValore,
  valoreBooleano,
  valoreNumero,
  valoreOggetto,
  valoreTesto,
  type ContestoChiamataNativa,
  type ValoreCalvino,
  type ValoreFunzioneNativa,
  type ValoreFunzioneUtente,
  type ValoreOggetto,
} from "../esecutore/valori.js";
import { risolviColore } from "./colori.js";
import {
  DIMENSIONE_MAX_TELA,
  FPS_MASSIMO,
  FPS_MINIMO,
  type AllineamentoOrizzontale,
  type AllineamentoVerticale,
  type ComandoGrafico,
  type StatoTelaNucleo,
  type TipoEventoGrafico,
  type UnitaAngoli,
} from "./tipiGrafica.js";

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
      `Passa una funzione o una funzione freccia, ad esempio ${nomeFunzione}(() => { ... }).`,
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

function esigiTelaCreata(
  stato: StatoTelaNucleo,
  nomeFunzione: string,
  ctx: ContestoChiamataNativa,
): void {
  if (!stato.telaCreata) {
    ctx.lanciaErrore(
      "GRA001",
      `Non puoi usare '${nomeFunzione}' prima di aver creato una tela.`,
      "Chiama prima Grafica.creaTela(400, 300) per creare la tela di disegno.",
    );
  }
}

function inviaComando(stato: StatoTelaNucleo, comando: ComandoGrafico): void {
  stato.driver?.eseguiComando(comando);
}

const ALLINEAMENTI_ORIZZONTALI: readonly AllineamentoOrizzontale[] = [
  "sinistra",
  "centro",
  "destra",
];
const ALLINEAMENTI_VERTICALI: readonly AllineamentoVerticale[] = [
  "alto",
  "centro",
  "basso",
];
const UNITA_ANGOLI: readonly UnitaAngoli[] = ["gradi", "radianti"];

export function creaOggettoGrafica(stato: StatoTelaNucleo): ValoreOggetto {
  const registraEvento = (
    nomeFunzione: string,
    tipoEvento: TipoEventoGrafico,
  ): ValoreFunzioneNativa =>
    fnNativa(nomeFunzione, (args, ctx) => {
      esigiNumeroArgomenti(args, 1, 1, nomeFunzione, `${nomeFunzione}(() => { ... })`, ctx);
      esigiTelaCreata(stato, nomeFunzione, ctx);
      const fn = esigiFunzione(args[0], nomeFunzione, ctx);
      stato.gestoriEventi.set(tipoEvento, {
        fn,
        sorgente: stato.sorgenteCorrente,
        intervallo: ctx.intervallo,
      });
      return VALORE_VUOTO;
    });

  const campi = new Map<string, ValoreCalvino>([
    // --- Tela e informazioni ---
    [
      "creaTela",
      fnNativa("Grafica.creaTela", (args, ctx) => {
        esigiNumeroArgomenti(args, 2, 2, "Grafica.creaTela", "Grafica.creaTela(400, 300)", ctx);
        const larghezza = esigiNumero(args[0], "Grafica.creaTela", 1, ctx);
        const altezza = esigiNumero(args[1], "Grafica.creaTela", 2, ctx);

        if (
          larghezza <= 0 ||
          altezza <= 0 ||
          larghezza > DIMENSIONE_MAX_TELA ||
          altezza > DIMENSIONE_MAX_TELA
        ) {
          ctx.lanciaErrore(
            "GRA002",
            `Le dimensioni della tela (${larghezza} × ${altezza}) non sono valide.`,
            `Usa larghezza e altezza comprese tra 1 e ${DIMENSIONE_MAX_TELA} pixel (es. Grafica.creaTela(400, 300)).`,
          );
        }

        stato.telaCreata = true;
        stato.larghezza = larghezza;
        stato.altezza = altezza;
        stato.unitaAngoli = "gradi";
        stato.profonditaStili = 0;
        stato.formaAperta = false;
        inviaComando(stato, { tipo: "creaTela", larghezza, altezza });
        return VALORE_VUOTO;
      }),
    ],
    [
      "sfondo",
      fnNativa("Grafica.sfondo", (args, ctx) => {
        esigiTelaCreata(stato, "Grafica.sfondo", ctx);
        const colore = risolviColore(args, "Grafica.sfondo", ctx);
        inviaComando(stato, { tipo: "sfondo", colore });
        return VALORE_VUOTO;
      }),
    ],
    [
      "larghezza",
      fnNativa("Grafica.larghezza", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.larghezza", "Grafica.larghezza()", ctx);
        esigiTelaCreata(stato, "Grafica.larghezza", ctx);
        return valoreNumero(stato.larghezza);
      }),
    ],
    [
      "altezza",
      fnNativa("Grafica.altezza", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.altezza", "Grafica.altezza()", ctx);
        esigiTelaCreata(stato, "Grafica.altezza", ctx);
        return valoreNumero(stato.altezza);
      }),
    ],
    [
      "fotogramma",
      fnNativa("Grafica.fotogramma", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.fotogramma", "Grafica.fotogramma()", ctx);
        esigiTelaCreata(stato, "Grafica.fotogramma", ctx);
        return valoreNumero(stato.fotogramma);
      }),
    ],

    // --- Forme 2D e testo ---
    [
      "punto",
      fnNativa("Grafica.punto", (args, ctx) => {
        esigiNumeroArgomenti(args, 2, 2, "Grafica.punto", "Grafica.punto(100, 100)", ctx);
        esigiTelaCreata(stato, "Grafica.punto", ctx);
        const x = esigiNumero(args[0], "Grafica.punto", 1, ctx);
        const y = esigiNumero(args[1], "Grafica.punto", 2, ctx);
        inviaComando(stato, { tipo: "punto", x, y });
        return VALORE_VUOTO;
      }),
    ],
    [
      "linea",
      fnNativa("Grafica.linea", (args, ctx) => {
        esigiNumeroArgomenti(args, 4, 4, "Grafica.linea", "Grafica.linea(0, 0, 100, 100)", ctx);
        esigiTelaCreata(stato, "Grafica.linea", ctx);
        const x1 = esigiNumero(args[0], "Grafica.linea", 1, ctx);
        const y1 = esigiNumero(args[1], "Grafica.linea", 2, ctx);
        const x2 = esigiNumero(args[2], "Grafica.linea", 3, ctx);
        const y2 = esigiNumero(args[3], "Grafica.linea", 4, ctx);
        inviaComando(stato, { tipo: "linea", x1, y1, x2, y2 });
        return VALORE_VUOTO;
      }),
    ],
    [
      "rettangolo",
      fnNativa("Grafica.rettangolo", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          4,
          5,
          "Grafica.rettangolo",
          "Grafica.rettangolo(50, 50, 120, 80)",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.rettangolo", ctx);
        const x = esigiNumero(args[0], "Grafica.rettangolo", 1, ctx);
        const y = esigiNumero(args[1], "Grafica.rettangolo", 2, ctx);
        const larghezza = esigiNumero(args[2], "Grafica.rettangolo", 3, ctx);
        const altezza = esigiNumero(args[3], "Grafica.rettangolo", 4, ctx);
        const raggio =
          args.length === 5 ? esigiNumero(args[4], "Grafica.rettangolo", 5, ctx) : undefined;
        if (raggio !== undefined && raggio < 0) {
          ctx.lanciaErrore(
            "GRA009",
            "Il raggio degli angoli del rettangolo non può essere negativo.",
            "Passa un valore maggiore o uguale a 0 per il raggio.",
          );
        }
        inviaComando(stato, { tipo: "rettangolo", x, y, larghezza, altezza, raggio });
        return VALORE_VUOTO;
      }),
    ],
    [
      "quadrato",
      fnNativa("Grafica.quadrato", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          3,
          4,
          "Grafica.quadrato",
          "Grafica.quadrato(50, 50, 80)",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.quadrato", ctx);
        const x = esigiNumero(args[0], "Grafica.quadrato", 1, ctx);
        const y = esigiNumero(args[1], "Grafica.quadrato", 2, ctx);
        const lato = esigiNumero(args[2], "Grafica.quadrato", 3, ctx);
        const raggio =
          args.length === 4 ? esigiNumero(args[3], "Grafica.quadrato", 4, ctx) : undefined;
        if (raggio !== undefined && raggio < 0) {
          ctx.lanciaErrore(
            "GRA009",
            "Il raggio degli angoli del quadrato non può essere negativo.",
            "Passa un valore maggiore o uguale a 0 per il raggio.",
          );
        }
        inviaComando(stato, { tipo: "quadrato", x, y, lato, raggio });
        return VALORE_VUOTO;
      }),
    ],
    [
      "cerchio",
      fnNativa("Grafica.cerchio", (args, ctx) => {
        esigiNumeroArgomenti(args, 3, 3, "Grafica.cerchio", "Grafica.cerchio(200, 150, 60)", ctx);
        esigiTelaCreata(stato, "Grafica.cerchio", ctx);
        const x = esigiNumero(args[0], "Grafica.cerchio", 1, ctx);
        const y = esigiNumero(args[1], "Grafica.cerchio", 2, ctx);
        const diametro = esigiNumero(args[2], "Grafica.cerchio", 3, ctx);
        inviaComando(stato, { tipo: "cerchio", x, y, diametro });
        return VALORE_VUOTO;
      }),
    ],
    [
      "ellisse",
      fnNativa("Grafica.ellisse", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          4,
          4,
          "Grafica.ellisse",
          "Grafica.ellisse(200, 150, 100, 60)",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.ellisse", ctx);
        const x = esigiNumero(args[0], "Grafica.ellisse", 1, ctx);
        const y = esigiNumero(args[1], "Grafica.ellisse", 2, ctx);
        const larghezza = esigiNumero(args[2], "Grafica.ellisse", 3, ctx);
        const altezza = esigiNumero(args[3], "Grafica.ellisse", 4, ctx);
        inviaComando(stato, { tipo: "ellisse", x, y, larghezza, altezza });
        return VALORE_VUOTO;
      }),
    ],
    [
      "triangolo",
      fnNativa("Grafica.triangolo", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          6,
          6,
          "Grafica.triangolo",
          "Grafica.triangolo(100, 200, 200, 50, 300, 200)",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.triangolo", ctx);
        const x1 = esigiNumero(args[0], "Grafica.triangolo", 1, ctx);
        const y1 = esigiNumero(args[1], "Grafica.triangolo", 2, ctx);
        const x2 = esigiNumero(args[2], "Grafica.triangolo", 3, ctx);
        const y2 = esigiNumero(args[3], "Grafica.triangolo", 4, ctx);
        const x3 = esigiNumero(args[4], "Grafica.triangolo", 5, ctx);
        const y3 = esigiNumero(args[5], "Grafica.triangolo", 6, ctx);
        inviaComando(stato, { tipo: "triangolo", x1, y1, x2, y2, x3, y3 });
        return VALORE_VUOTO;
      }),
    ],
    [
      "arco",
      fnNativa("Grafica.arco", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          6,
          6,
          "Grafica.arco",
          "Grafica.arco(200, 150, 100, 100, 0, 180)",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.arco", ctx);
        const x = esigiNumero(args[0], "Grafica.arco", 1, ctx);
        const y = esigiNumero(args[1], "Grafica.arco", 2, ctx);
        const larghezza = esigiNumero(args[2], "Grafica.arco", 3, ctx);
        const altezza = esigiNumero(args[3], "Grafica.arco", 4, ctx);
        const inizio = esigiNumero(args[4], "Grafica.arco", 5, ctx);
        const fine = esigiNumero(args[5], "Grafica.arco", 6, ctx);
        inviaComando(stato, { tipo: "arco", x, y, larghezza, altezza, inizio, fine });
        return VALORE_VUOTO;
      }),
    ],
    [
      "iniziaForma",
      fnNativa("Grafica.iniziaForma", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.iniziaForma", "Grafica.iniziaForma()", ctx);
        esigiTelaCreata(stato, "Grafica.iniziaForma", ctx);
        if (stato.formaAperta) {
          ctx.lanciaErrore(
            "GRA006",
            "Una forma è già aperta: non puoi chiamare di nuovo 'Grafica.iniziaForma()'.",
            "Chiudi prima la forma precedente con Grafica.terminaForma().",
          );
        }
        stato.formaAperta = true;
        inviaComando(stato, { tipo: "iniziaForma" });
        return VALORE_VUOTO;
      }),
    ],
    [
      "vertice",
      fnNativa("Grafica.vertice", (args, ctx) => {
        esigiNumeroArgomenti(args, 2, 2, "Grafica.vertice", "Grafica.vertice(100, 50)", ctx);
        esigiTelaCreata(stato, "Grafica.vertice", ctx);
        if (!stato.formaAperta) {
          ctx.lanciaErrore(
            "GRA006",
            "Non puoi chiamare 'Grafica.vertice' prima di iniziare una forma.",
            "Apri prima il poligono con Grafica.iniziaForma() e chiudilo con Grafica.terminaForma().",
          );
        }
        const x = esigiNumero(args[0], "Grafica.vertice", 1, ctx);
        const y = esigiNumero(args[1], "Grafica.vertice", 2, ctx);
        inviaComando(stato, { tipo: "vertice", x, y });
        return VALORE_VUOTO;
      }),
    ],
    [
      "terminaForma",
      fnNativa("Grafica.terminaForma", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          0,
          1,
          "Grafica.terminaForma",
          "Grafica.terminaForma()",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.terminaForma", ctx);
        if (!stato.formaAperta) {
          ctx.lanciaErrore(
            "GRA006",
            "Non puoi chiamare 'Grafica.terminaForma' senza aver aperto una forma.",
            "Chiama prima Grafica.iniziaForma() e aggiungi i vertici con Grafica.vertice(x, y).",
          );
        }
        const chiudi =
          args.length === 1 ? esigiBooleano(args[0], "Grafica.terminaForma", 1, ctx) : true;
        stato.formaAperta = false;
        inviaComando(stato, { tipo: "terminaForma", chiudi });
        return VALORE_VUOTO;
      }),
    ],
    [
      "scriviTesto",
      fnNativa("Grafica.scriviTesto", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          3,
          3,
          "Grafica.scriviTesto",
          'Grafica.scriviTesto("Ciao!", 100, 100)',
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.scriviTesto", ctx);
        const contenuto = formattaValore(args[0], "stampa");
        const x = esigiNumero(args[1], "Grafica.scriviTesto", 2, ctx);
        const y = esigiNumero(args[2], "Grafica.scriviTesto", 3, ctx);
        inviaComando(stato, { tipo: "scriviTesto", contenuto, x, y });
        return VALORE_VUOTO;
      }),
    ],
    [
      "dimensioneTesto",
      fnNativa("Grafica.dimensioneTesto", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          1,
          1,
          "Grafica.dimensioneTesto",
          "Grafica.dimensioneTesto(18)",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.dimensioneTesto", ctx);
        const dimensione = esigiNumero(args[0], "Grafica.dimensioneTesto", 1, ctx);
        if (dimensione <= 0) {
          ctx.lanciaErrore(
            "GRA009",
            "La dimensione del testo deve essere maggiore di 0.",
            "Passa un valore positivo, ad esempio Grafica.dimensioneTesto(16).",
          );
        }
        inviaComando(stato, { tipo: "dimensioneTesto", dimensione });
        return VALORE_VUOTO;
      }),
    ],
    [
      "allineamentoTesto",
      fnNativa("Grafica.allineamentoTesto", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          1,
          2,
          "Grafica.allineamentoTesto",
          'Grafica.allineamentoTesto("centro", "centro")',
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.allineamentoTesto", ctx);
        const orizz = esigiTesto(args[0], "Grafica.allineamentoTesto", 1, ctx).trim().toLowerCase();
        if (!ALLINEAMENTI_ORIZZONTALI.includes(orizz as AllineamentoOrizzontale)) {
          const simile = suggerisciSimile(orizz, ALLINEAMENTI_ORIZZONTALI);
          ctx.lanciaErrore(
            "GRA008",
            `L'allineamento orizzontale '${orizz}' non è valido.${simile ? ` Forse intendevi '${simile}'?` : ""}`,
            'Usa "sinistra", "centro" oppure "destra".',
          );
        }

        let vert: AllineamentoVerticale = "basso";
        if (args.length === 2) {
          const v = esigiTesto(args[1], "Grafica.allineamentoTesto", 2, ctx).trim().toLowerCase();
          if (!ALLINEAMENTI_VERTICALI.includes(v as AllineamentoVerticale)) {
            const simile = suggerisciSimile(v, ALLINEAMENTI_VERTICALI);
            ctx.lanciaErrore(
              "GRA008",
              `L'allineamento verticale '${v}' non è valido.${simile ? ` Forse intendevi '${simile}'?` : ""}`,
              'Usa "alto", "centro" oppure "basso".',
            );
          }
          vert = v as AllineamentoVerticale;
        }

        inviaComando(stato, {
          tipo: "allineamentoTesto",
          orizzontale: orizz as AllineamentoOrizzontale,
          verticale: vert,
        });
        return VALORE_VUOTO;
      }),
    ],

    // --- Stile e colori ---
    [
      "riempimento",
      fnNativa("Grafica.riempimento", (args, ctx) => {
        esigiTelaCreata(stato, "Grafica.riempimento", ctx);
        const colore = risolviColore(args, "Grafica.riempimento", ctx);
        inviaComando(stato, { tipo: "riempimento", colore });
        return VALORE_VUOTO;
      }),
    ],
    [
      "nessunRiempimento",
      fnNativa("Grafica.nessunRiempimento", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          0,
          0,
          "Grafica.nessunRiempimento",
          "Grafica.nessunRiempimento()",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.nessunRiempimento", ctx);
        inviaComando(stato, { tipo: "nessunRiempimento" });
        return VALORE_VUOTO;
      }),
    ],
    [
      "contorno",
      fnNativa("Grafica.contorno", (args, ctx) => {
        esigiTelaCreata(stato, "Grafica.contorno", ctx);
        const colore = risolviColore(args, "Grafica.contorno", ctx);
        inviaComando(stato, { tipo: "contorno", colore });
        return VALORE_VUOTO;
      }),
    ],
    [
      "nessunContorno",
      fnNativa("Grafica.nessunContorno", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          0,
          0,
          "Grafica.nessunContorno",
          "Grafica.nessunContorno()",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.nessunContorno", ctx);
        inviaComando(stato, { tipo: "nessunContorno" });
        return VALORE_VUOTO;
      }),
    ],
    [
      "spessoreContorno",
      fnNativa("Grafica.spessoreContorno", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          1,
          1,
          "Grafica.spessoreContorno",
          "Grafica.spessoreContorno(2)",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.spessoreContorno", ctx);
        const spessore = esigiNumero(args[0], "Grafica.spessoreContorno", 1, ctx);
        if (spessore < 0) {
          ctx.lanciaErrore(
            "GRA009",
            "Lo spessore del contorno non può essere negativo.",
            "Passa un numero maggiore o uguale a 0 (es. Grafica.spessoreContorno(3)).",
          );
        }
        inviaComando(stato, { tipo: "spessoreContorno", spessore });
        return VALORE_VUOTO;
      }),
    ],

    // --- Trasformazioni e stato grafico ---
    [
      "trasla",
      fnNativa("Grafica.trasla", (args, ctx) => {
        esigiNumeroArgomenti(args, 2, 2, "Grafica.trasla", "Grafica.trasla(100, 50)", ctx);
        esigiTelaCreata(stato, "Grafica.trasla", ctx);
        const dx = esigiNumero(args[0], "Grafica.trasla", 1, ctx);
        const dy = esigiNumero(args[1], "Grafica.trasla", 2, ctx);
        inviaComando(stato, { tipo: "trasla", dx, dy });
        return VALORE_VUOTO;
      }),
    ],
    [
      "ruota",
      fnNativa("Grafica.ruota", (args, ctx) => {
        esigiNumeroArgomenti(args, 1, 1, "Grafica.ruota", "Grafica.ruota(45)", ctx);
        esigiTelaCreata(stato, "Grafica.ruota", ctx);
        const angolo = esigiNumero(args[0], "Grafica.ruota", 1, ctx);
        inviaComando(stato, { tipo: "ruota", angolo });
        return VALORE_VUOTO;
      }),
    ],
    [
      "scala",
      fnNativa("Grafica.scala", (args, ctx) => {
        esigiNumeroArgomenti(args, 1, 2, "Grafica.scala", "Grafica.scala(2)", ctx);
        esigiTelaCreata(stato, "Grafica.scala", ctx);
        const fx = esigiNumero(args[0], "Grafica.scala", 1, ctx);
        const fy = args.length === 2 ? esigiNumero(args[1], "Grafica.scala", 2, ctx) : fx;
        inviaComando(stato, { tipo: "scala", fx, fy });
        return VALORE_VUOTO;
      }),
    ],
    [
      "modalitaAngoli",
      fnNativa("Grafica.modalitaAngoli", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          1,
          1,
          "Grafica.modalitaAngoli",
          'Grafica.modalitaAngoli("gradi")',
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.modalitaAngoli", ctx);
        const unita = esigiTesto(args[0], "Grafica.modalitaAngoli", 1, ctx).trim().toLowerCase();
        if (!UNITA_ANGOLI.includes(unita as UnitaAngoli)) {
          const simile = suggerisciSimile(unita, UNITA_ANGOLI);
          ctx.lanciaErrore(
            "GRA008",
            `L'unità angolare '${unita}' non è valida.${simile ? ` Forse intendevi '${simile}'?` : ""}`,
            'Usa "gradi" oppure "radianti".',
          );
        }
        stato.unitaAngoli = unita as UnitaAngoli;
        inviaComando(stato, { tipo: "modalitaAngoli", unita: stato.unitaAngoli });
        return VALORE_VUOTO;
      }),
    ],
    [
      "salvaStile",
      fnNativa("Grafica.salvaStile", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.salvaStile", "Grafica.salvaStile()", ctx);
        esigiTelaCreata(stato, "Grafica.salvaStile", ctx);
        stato.profonditaStili += 1;
        inviaComando(stato, { tipo: "salvaStile" });
        return VALORE_VUOTO;
      }),
    ],
    [
      "ripristinaStile",
      fnNativa("Grafica.ripristinaStile", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          0,
          0,
          "Grafica.ripristinaStile",
          "Grafica.ripristinaStile()",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.ripristinaStile", ctx);
        if (stato.profonditaStili <= 0) {
          ctx.lanciaErrore(
            "GRA005",
            "Non c'è nessuno stato grafico salvato da ripristinare.",
            "Chiama Grafica.salvaStile() prima di usare Grafica.ripristinaStile().",
          );
        }
        stato.profonditaStili -= 1;
        inviaComando(stato, { tipo: "ripristinaStile" });
        return VALORE_VUOTO;
      }),
    ],

    // --- Animazione ed eventi ---
    [
      "anima",
      fnNativa("Grafica.anima", (args, ctx) => {
        esigiNumeroArgomenti(args, 1, 1, "Grafica.anima", "Grafica.anima(() => { ... })", ctx);
        esigiTelaCreata(stato, "Grafica.anima", ctx);
        const fn = esigiFunzione(args[0], "Grafica.anima", ctx);
        stato.fnAnima = {
          fn,
          sorgente: stato.sorgenteCorrente,
          intervallo: ctx.intervallo,
        };
        stato.animazioneAttiva = true;
        stato.driver?.impostaAnimazione(true, stato.fotogrammiAlSecondo);
        return VALORE_VUOTO;
      }),
    ],
    [
      "fotogrammiAlSecondo",
      fnNativa("Grafica.fotogrammiAlSecondo", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          1,
          1,
          "Grafica.fotogrammiAlSecondo",
          "Grafica.fotogrammiAlSecondo(30)",
          ctx,
        );
        esigiTelaCreata(stato, "Grafica.fotogrammiAlSecondo", ctx);
        const fps = esigiNumero(args[0], "Grafica.fotogrammiAlSecondo", 1, ctx);
        if (fps < FPS_MINIMO || fps > FPS_MASSIMO) {
          ctx.lanciaErrore(
            "GRA007",
            `La velocità di animazione (${fps}) deve essere compresa tra ${FPS_MINIMO} e ${FPS_MASSIMO} fotogrammi al secondo.`,
            "Usa ad esempio Grafica.fotogrammiAlSecondo(30) oppure 60.",
          );
        }
        stato.fotogrammiAlSecondo = fps;
        stato.driver?.impostaFotogrammiAlSecondo(fps);
        return VALORE_VUOTO;
      }),
    ],
    [
      "fermaCiclo",
      fnNativa("Grafica.fermaCiclo", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.fermaCiclo", "Grafica.fermaCiclo()", ctx);
        esigiTelaCreata(stato, "Grafica.fermaCiclo", ctx);
        stato.animazioneAttiva = false;
        stato.driver?.fermaCiclo();
        return VALORE_VUOTO;
      }),
    ],
    [
      "riprendiCiclo",
      fnNativa("Grafica.riprendiCiclo", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.riprendiCiclo", "Grafica.riprendiCiclo()", ctx);
        esigiTelaCreata(stato, "Grafica.riprendiCiclo", ctx);
        if (stato.fnAnima !== null) {
          stato.animazioneAttiva = true;
          stato.driver?.riprendiCiclo();
        }
        return VALORE_VUOTO;
      }),
    ],
    [
      "ridisegna",
      fnNativa("Grafica.ridisegna", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.ridisegna", "Grafica.ridisegna()", ctx);
        esigiTelaCreata(stato, "Grafica.ridisegna", ctx);
        stato.driver?.ridisegna();
        return VALORE_VUOTO;
      }),
    ],
    [
      "mouseX",
      fnNativa("Grafica.mouseX", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.mouseX", "Grafica.mouseX()", ctx);
        return valoreNumero(stato.interazione.mouseX);
      }),
    ],
    [
      "mouseY",
      fnNativa("Grafica.mouseY", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.mouseY", "Grafica.mouseY()", ctx);
        return valoreNumero(stato.interazione.mouseY);
      }),
    ],
    [
      "mousePremuto",
      fnNativa("Grafica.mousePremuto", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.mousePremuto", "Grafica.mousePremuto()", ctx);
        return valoreBooleano(stato.interazione.mousePremuto);
      }),
    ],
    [
      "tastoPremuto",
      fnNativa("Grafica.tastoPremuto", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.tastoPremuto", "Grafica.tastoPremuto()", ctx);
        return valoreBooleano(stato.interazione.tastoPremuto);
      }),
    ],
    [
      "tasto",
      fnNativa("Grafica.tasto", (args, ctx) => {
        esigiNumeroArgomenti(args, 0, 0, "Grafica.tasto", "Grafica.tasto()", ctx);
        return valoreTesto(stato.interazione.tasto);
      }),
    ],
    ["suClickMouse", registraEvento("Grafica.suClickMouse", "clickMouse")],
    ["suPressioneMouse", registraEvento("Grafica.suPressioneMouse", "pressioneMouse")],
    ["suRilascioMouse", registraEvento("Grafica.suRilascioMouse", "rilascioMouse")],
    ["suMovimentoMouse", registraEvento("Grafica.suMovimentoMouse", "movimentoMouse")],
    ["suTastoPremuto", registraEvento("Grafica.suTastoPremuto", "tastoPremuto")],
    ["suTastoRilasciato", registraEvento("Grafica.suTastoRilasciato", "tastoRilasciato")],

    // --- Utilità matematico-grafiche ---
    [
      "mappa",
      fnNativa("Grafica.mappa", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          5,
          5,
          "Grafica.mappa",
          "Grafica.mappa(50, 0, 100, 0, 255)",
          ctx,
        );
        const valore = esigiNumero(args[0], "Grafica.mappa", 1, ctx);
        const inizio1 = esigiNumero(args[1], "Grafica.mappa", 2, ctx);
        const fine1 = esigiNumero(args[2], "Grafica.mappa", 3, ctx);
        const inizio2 = esigiNumero(args[3], "Grafica.mappa", 4, ctx);
        const fine2 = esigiNumero(args[4], "Grafica.mappa", 5, ctx);
        if (inizio1 === fine1) {
          ctx.lanciaErrore(
            "GRA009",
            "In 'Grafica.mappa', l'intervallo di partenza non può avere inizio e fine uguali.",
            "Usa due estremi distinti per l'intervallo iniziale (es. Grafica.mappa(x, 0, 100, 0, 255)).",
          );
        }
        const risultato = inizio2 + ((valore - inizio1) / (fine1 - inizio1)) * (fine2 - inizio2);
        return valoreNumero(risultato);
      }),
    ],
    [
      "limita",
      fnNativa("Grafica.limita", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          3,
          3,
          "Grafica.limita",
          "Grafica.limita(valore, 0, 100)",
          ctx,
        );
        const valore = esigiNumero(args[0], "Grafica.limita", 1, ctx);
        const minimo = esigiNumero(args[1], "Grafica.limita", 2, ctx);
        const massimo = esigiNumero(args[2], "Grafica.limita", 3, ctx);
        if (minimo > massimo) {
          ctx.lanciaErrore(
            "GRA009",
            `In 'Grafica.limita', il minimo (${minimo}) non può essere maggiore del massimo (${massimo}).`,
            "Inverti i limiti così che il minimo sia minore o uguale al massimo.",
          );
        }
        return valoreNumero(Math.min(Math.max(valore, minimo), massimo));
      }),
    ],
    [
      "distanza",
      fnNativa("Grafica.distanza", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          4,
          4,
          "Grafica.distanza",
          "Grafica.distanza(0, 0, 3, 4)",
          ctx,
        );
        const x1 = esigiNumero(args[0], "Grafica.distanza", 1, ctx);
        const y1 = esigiNumero(args[1], "Grafica.distanza", 2, ctx);
        const x2 = esigiNumero(args[2], "Grafica.distanza", 3, ctx);
        const y2 = esigiNumero(args[3], "Grafica.distanza", 4, ctx);
        return valoreNumero(Math.hypot(x2 - x1, y2 - y1));
      }),
    ],
    [
      "interpola",
      fnNativa("Grafica.interpola", (args, ctx) => {
        esigiNumeroArgomenti(
          args,
          3,
          3,
          "Grafica.interpola",
          "Grafica.interpola(0, 100, 0.5)",
          ctx,
        );
        const inizio = esigiNumero(args[0], "Grafica.interpola", 1, ctx);
        const fine = esigiNumero(args[1], "Grafica.interpola", 2, ctx);
        const frazione = esigiNumero(args[2], "Grafica.interpola", 3, ctx);
        return valoreNumero(inizio + (fine - inizio) * frazione);
      }),
    ],
  ]);

  return valoreOggetto(campi);
}
