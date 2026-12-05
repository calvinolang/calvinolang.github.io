import type { AmbienteTipi } from "../tipi/ambienteTipi.js";
import {
  TIPO_BOOLEANO,
  TIPO_NUMERO,
  TIPO_QUALSIASI,
  TIPO_TESTO,
  TIPO_VUOTO,
  tipoFunzione,
  tipoOggetto,
  type CampoTipoRisolto,
} from "../tipi/rappresentazione.js";

export function registraTipiGrafica(amb: AmbienteTipi): void {
  const fnVuoto0 = tipoFunzione([], TIPO_VUOTO);
  const fnNum0 = tipoFunzione([], TIPO_NUMERO);
  const fnBool0 = tipoFunzione([], TIPO_BOOLEANO);
  const fnTesto0 = tipoFunzione([], TIPO_TESTO);
  const fnColore = tipoFunzione(
    [{ nome: "colore", tipo: TIPO_QUALSIASI }],
    TIPO_VUOTO,
    TIPO_QUALSIASI,
  );
  const fnCallbackVuoto = tipoFunzione(
    [{ nome: "azione", tipo: tipoFunzione([], TIPO_VUOTO) }],
    TIPO_VUOTO,
  );
  const fnCallbackTasto = tipoFunzione(
    [{ nome: "azione", tipo: tipoFunzione([{ nome: "tasto", tipo: TIPO_TESTO }], TIPO_VUOTO) }],
    TIPO_VUOTO,
  );

  const campiGrafica = new Map<string, CampoTipoRisolto>([
    // Tela e stato
    [
      "creaTela",
      {
        tipo: tipoFunzione(
          [
            { nome: "larghezza", tipo: TIPO_NUMERO },
            { nome: "altezza", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    ["sfondo", { tipo: fnColore, opzionale: false }],
    ["larghezza", { tipo: fnNum0, opzionale: false }],
    ["altezza", { tipo: fnNum0, opzionale: false }],
    ["fotogramma", { tipo: fnNum0, opzionale: false }],

    // Forme 2D e testo
    [
      "punto",
      {
        tipo: tipoFunzione(
          [
            { nome: "x", tipo: TIPO_NUMERO },
            { nome: "y", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "linea",
      {
        tipo: tipoFunzione(
          [
            { nome: "x1", tipo: TIPO_NUMERO },
            { nome: "y1", tipo: TIPO_NUMERO },
            { nome: "x2", tipo: TIPO_NUMERO },
            { nome: "y2", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "rettangolo",
      {
        tipo: tipoFunzione(
          [
            { nome: "x", tipo: TIPO_NUMERO },
            { nome: "y", tipo: TIPO_NUMERO },
            { nome: "larghezza", tipo: TIPO_NUMERO },
            { nome: "altezza", tipo: TIPO_NUMERO },
            { nome: "raggio", tipo: TIPO_NUMERO, opzionale: true },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "quadrato",
      {
        tipo: tipoFunzione(
          [
            { nome: "x", tipo: TIPO_NUMERO },
            { nome: "y", tipo: TIPO_NUMERO },
            { nome: "lato", tipo: TIPO_NUMERO },
            { nome: "raggio", tipo: TIPO_NUMERO, opzionale: true },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "cerchio",
      {
        tipo: tipoFunzione(
          [
            { nome: "x", tipo: TIPO_NUMERO },
            { nome: "y", tipo: TIPO_NUMERO },
            { nome: "diametro", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "ellisse",
      {
        tipo: tipoFunzione(
          [
            { nome: "x", tipo: TIPO_NUMERO },
            { nome: "y", tipo: TIPO_NUMERO },
            { nome: "larghezza", tipo: TIPO_NUMERO },
            { nome: "altezza", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "triangolo",
      {
        tipo: tipoFunzione(
          [
            { nome: "x1", tipo: TIPO_NUMERO },
            { nome: "y1", tipo: TIPO_NUMERO },
            { nome: "x2", tipo: TIPO_NUMERO },
            { nome: "y2", tipo: TIPO_NUMERO },
            { nome: "x3", tipo: TIPO_NUMERO },
            { nome: "y3", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "arco",
      {
        tipo: tipoFunzione(
          [
            { nome: "x", tipo: TIPO_NUMERO },
            { nome: "y", tipo: TIPO_NUMERO },
            { nome: "larghezza", tipo: TIPO_NUMERO },
            { nome: "altezza", tipo: TIPO_NUMERO },
            { nome: "inizio", tipo: TIPO_NUMERO },
            { nome: "fine", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    ["iniziaForma", { tipo: fnVuoto0, opzionale: false }],
    [
      "vertice",
      {
        tipo: tipoFunzione(
          [
            { nome: "x", tipo: TIPO_NUMERO },
            { nome: "y", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "terminaForma",
      {
        tipo: tipoFunzione(
          [{ nome: "chiudi", tipo: TIPO_BOOLEANO, opzionale: true }],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "scriviTesto",
      {
        tipo: tipoFunzione(
          [
            { nome: "contenuto", tipo: TIPO_QUALSIASI },
            { nome: "x", tipo: TIPO_NUMERO },
            { nome: "y", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "dimensioneTesto",
      {
        tipo: tipoFunzione([{ nome: "px", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    [
      "allineamentoTesto",
      {
        tipo: tipoFunzione(
          [
            { nome: "orizzontale", tipo: TIPO_TESTO },
            { nome: "verticale", tipo: TIPO_TESTO, opzionale: true },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],

    // Stile e colori
    ["riempimento", { tipo: fnColore, opzionale: false }],
    ["nessunRiempimento", { tipo: fnVuoto0, opzionale: false }],
    ["contorno", { tipo: fnColore, opzionale: false }],
    ["nessunContorno", { tipo: fnVuoto0, opzionale: false }],
    [
      "spessoreContorno",
      {
        tipo: tipoFunzione([{ nome: "spessore", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],

    // Trasformazioni e stato grafico
    [
      "trasla",
      {
        tipo: tipoFunzione(
          [
            { nome: "dx", tipo: TIPO_NUMERO },
            { nome: "dy", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "ruota",
      {
        tipo: tipoFunzione([{ nome: "angolo", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    [
      "scala",
      {
        tipo: tipoFunzione(
          [
            { nome: "fattoreX", tipo: TIPO_NUMERO },
            { nome: "fattoreY", tipo: TIPO_NUMERO, opzionale: true },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "modalitaAngoli",
      {
        tipo: tipoFunzione([{ nome: "unita", tipo: TIPO_TESTO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    ["salvaStile", { tipo: fnVuoto0, opzionale: false }],
    ["ripristinaStile", { tipo: fnVuoto0, opzionale: false }],

    // Animazione ed eventi
    ["anima", { tipo: fnCallbackVuoto, opzionale: false }],
    [
      "fotogrammiAlSecondo",
      {
        tipo: tipoFunzione([{ nome: "fps", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    ["fermaCiclo", { tipo: fnVuoto0, opzionale: false }],
    ["riprendiCiclo", { tipo: fnVuoto0, opzionale: false }],
    ["ridisegna", { tipo: fnVuoto0, opzionale: false }],
    ["mouseX", { tipo: fnNum0, opzionale: false }],
    ["mouseY", { tipo: fnNum0, opzionale: false }],
    ["mousePremuto", { tipo: fnBool0, opzionale: false }],
    ["tastoPremuto", { tipo: fnBool0, opzionale: false }],
    ["tasto", { tipo: fnTesto0, opzionale: false }],
    ["suClickMouse", { tipo: fnCallbackVuoto, opzionale: false }],
    ["suPressioneMouse", { tipo: fnCallbackVuoto, opzionale: false }],
    ["suRilascioMouse", { tipo: fnCallbackVuoto, opzionale: false }],
    ["suMovimentoMouse", { tipo: fnCallbackVuoto, opzionale: false }],
    ["suTastoPremuto", { tipo: fnCallbackTasto, opzionale: false }],
    ["suTastoRilasciato", { tipo: fnCallbackTasto, opzionale: false }],

    // Utilità matematico-grafiche
    [
      "mappa",
      {
        tipo: tipoFunzione(
          [
            { nome: "valore", tipo: TIPO_NUMERO },
            { nome: "inizio1", tipo: TIPO_NUMERO },
            { nome: "fine1", tipo: TIPO_NUMERO },
            { nome: "inizio2", tipo: TIPO_NUMERO },
            { nome: "fine2", tipo: TIPO_NUMERO },
          ],
          TIPO_NUMERO,
        ),
        opzionale: false,
      },
    ],
    [
      "limita",
      {
        tipo: tipoFunzione(
          [
            { nome: "valore", tipo: TIPO_NUMERO },
            { nome: "minimo", tipo: TIPO_NUMERO },
            { nome: "massimo", tipo: TIPO_NUMERO },
          ],
          TIPO_NUMERO,
        ),
        opzionale: false,
      },
    ],
    [
      "distanza",
      {
        tipo: tipoFunzione(
          [
            { nome: "x1", tipo: TIPO_NUMERO },
            { nome: "y1", tipo: TIPO_NUMERO },
            { nome: "x2", tipo: TIPO_NUMERO },
            { nome: "y2", tipo: TIPO_NUMERO },
          ],
          TIPO_NUMERO,
        ),
        opzionale: false,
      },
    ],
    [
      "interpola",
      {
        tipo: tipoFunzione(
          [
            { nome: "inizio", tipo: TIPO_NUMERO },
            { nome: "fine", tipo: TIPO_NUMERO },
            { nome: "frazione", tipo: TIPO_NUMERO },
          ],
          TIPO_NUMERO,
        ),
        opzionale: false,
      },
    ],
  ]);

  amb.dichiara("Grafica", tipoOggetto(campiGrafica), false, true, true);
}
