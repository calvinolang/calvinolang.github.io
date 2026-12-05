import type { AmbienteTipi } from "../tipi/ambienteTipi.js";
import {
  TIPO_BOOLEANO,
  TIPO_NUMERO,
  TIPO_QUALSIASI,
  TIPO_TESTO,
  TIPO_VUOTO,
  tipoFunzione,
  tipoLista,
  tipoOggetto,
  type CampoTipoRisolto,
} from "../tipi/rappresentazione.js";

export function registraTipiAgenti(amb: AmbienteTipi): void {
  const fnVuoto0 = tipoFunzione([], TIPO_VUOTO);
  const fnNum0 = tipoFunzione([], TIPO_NUMERO);
  const fnBool0 = tipoFunzione([], TIPO_BOOLEANO);
  const fnTesto0 = tipoFunzione([], TIPO_TESTO);
  const fnColore = tipoFunzione(
    [{ nome: "colore", tipo: TIPO_QUALSIASI }],
    TIPO_VUOTO,
    TIPO_QUALSIASI,
  );
  const fnLeggi = tipoFunzione(
    [
      { nome: "chiave", tipo: TIPO_TESTO },
      { nome: "predefinito", tipo: TIPO_QUALSIASI, opzionale: true },
    ],
    TIPO_QUALSIASI,
  );
  const fnImposta = tipoFunzione(
    [
      { nome: "chiave", tipo: TIPO_TESTO },
      { nome: "valore", tipo: TIPO_QUALSIASI },
    ],
    TIPO_VUOTO,
  );

  // Tipi oggetto per Cella e Agente (aperti su operazioni interne senza OOP/classi)
  const campiCella = new Map<string, CampoTipoRisolto>([
    ["x", { tipo: TIPO_NUMERO, opzionale: false }],
    ["y", { tipo: TIPO_NUMERO, opzionale: false }],
    ["colore", { tipo: fnTesto0, opzionale: false }],
    ["impostaColore", { tipo: fnColore, opzionale: false }],
    ["leggi", { tipo: fnLeggi, opzionale: false }],
    ["imposta", { tipo: fnImposta, opzionale: false }],
    [
      "vicini",
      {
        tipo: tipoFunzione(
          [{ nome: "includiDiagonali", tipo: TIPO_BOOLEANO, opzionale: true }],
          tipoLista(TIPO_QUALSIASI),
        ),
        opzionale: false,
      },
    ],
    [
      "agentiQui",
      {
        tipo: tipoFunzione(
          [{ nome: "specie", tipo: TIPO_TESTO, opzionale: true }],
          tipoLista(TIPO_QUALSIASI),
        ),
        opzionale: false,
      },
    ],
  ]);
  const tipoCella = tipoOggetto(campiCella);

  const campiAgente = new Map<string, CampoTipoRisolto>([
    ["id", { tipo: TIPO_NUMERO, opzionale: false }],
    ["specie", { tipo: TIPO_TESTO, opzionale: false }],
    ["x", { tipo: fnNum0, opzionale: false }],
    ["y", { tipo: fnNum0, opzionale: false }],
    ["direzione", { tipo: fnNum0, opzionale: false }],
    ["colore", { tipo: fnTesto0, opzionale: false }],
    ["dimensione", { tipo: fnNum0, opzionale: false }],
    ["forma", { tipo: fnTesto0, opzionale: false }],
    ["vivo", { tipo: fnBool0, opzionale: false }],
    ["leggi", { tipo: fnLeggi, opzionale: false }],
    ["imposta", { tipo: fnImposta, opzionale: false }],
    [
      "avanza",
      {
        tipo: tipoFunzione([{ nome: "distanza", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    [
      "indietro",
      {
        tipo: tipoFunzione([{ nome: "distanza", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    [
      "giraDestra",
      {
        tipo: tipoFunzione([{ nome: "gradi", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    [
      "giraSinistra",
      {
        tipo: tipoFunzione([{ nome: "gradi", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    [
      "impostaDirezione",
      {
        tipo: tipoFunzione([{ nome: "gradi", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    [
      "orientaVerso",
      {
        tipo: tipoFunzione([{ nome: "bersaglio", tipo: TIPO_QUALSIASI }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    [
      "vaiA",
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
    ["impostaColore", { tipo: fnColore, opzionale: false }],
    [
      "impostaDimensione",
      {
        tipo: tipoFunzione([{ nome: "fattore", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    [
      "impostaForma",
      {
        tipo: tipoFunzione([{ nome: "forma", tipo: TIPO_TESTO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    ["pennaGiu", { tipo: fnVuoto0, opzionale: false }],
    ["pennaSu", { tipo: fnVuoto0, opzionale: false }],
    ["cellaSotto", { tipo: tipoFunzione([], tipoCella), opzionale: false }],
    [
      "cellaDavanti",
      {
        tipo: tipoFunzione([{ nome: "distanza", tipo: TIPO_NUMERO, opzionale: true }], tipoCella),
        opzionale: false,
      },
    ],
    [
      "vicini",
      {
        tipo: tipoFunzione(
          [
            { nome: "raggio", tipo: TIPO_NUMERO },
            { nome: "specie", tipo: TIPO_TESTO, opzionale: true },
          ],
          tipoLista(TIPO_QUALSIASI),
        ),
        opzionale: false,
      },
    ],
    [
      "distanzaDa",
      {
        tipo: tipoFunzione([{ nome: "bersaglio", tipo: TIPO_QUALSIASI }], TIPO_NUMERO),
        opzionale: false,
      },
    ],
    [
      "riproduci",
      {
        tipo: tipoFunzione(
          [
            {
              nome: "init",
              tipo: tipoFunzione([{ nome: "figlio", tipo: TIPO_QUALSIASI }], TIPO_VUOTO),
              opzionale: true,
            },
          ],
          TIPO_QUALSIASI,
        ),
        opzionale: false,
      },
    ],
    ["elimina", { tipo: fnVuoto0, opzionale: false }],
  ]);
  const tipoAgente = tipoOggetto(campiAgente);

  const tipoOpzioniMondo = tipoOggetto(
    new Map<string, CampoTipoRisolto>([
      ["toroidale", { tipo: TIPO_BOOLEANO, opzionale: true }],
      ["dimensioneCella", { tipo: TIPO_NUMERO, opzionale: true }],
      ["sfondo", { tipo: TIPO_TESTO, opzionale: true }],
    ]),
  );

  const campiAgenti = new Map<string, CampoTipoRisolto>([
    [
      "creaMondo",
      {
        tipo: tipoFunzione(
          [
            { nome: "larghezza", tipo: TIPO_NUMERO },
            { nome: "altezza", tipo: TIPO_NUMERO },
            { nome: "opzioni", tipo: tipoOpzioniMondo, opzionale: true },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    ["larghezzaMondo", { tipo: fnNum0, opzionale: false }],
    ["altezzaMondo", { tipo: fnNum0, opzionale: false }],
    ["passo", { tipo: fnNum0, opzionale: false }],
    ["pulisciTracce", { tipo: fnVuoto0, opzionale: false }],
    ["azzeraMondo", { tipo: fnVuoto0, opzionale: false }],
    [
      "crea",
      {
        tipo: tipoFunzione(
          [
            { nome: "quantita", tipo: TIPO_NUMERO },
            { nome: "specieOInit", tipo: TIPO_QUALSIASI, opzionale: true },
            {
              nome: "init",
              tipo: tipoFunzione([{ nome: "a", tipo: tipoAgente }], TIPO_VUOTO),
              opzionale: true,
            },
          ],
          tipoLista(tipoAgente),
        ),
        opzionale: false,
      },
    ],
    ["tutti", { tipo: tipoFunzione([], tipoLista(tipoAgente)), opzionale: false }],
    [
      "specie",
      {
        tipo: tipoFunzione([{ nome: "nome", tipo: TIPO_TESTO }], tipoLista(tipoAgente)),
        opzionale: false,
      },
    ],
    [
      "conta",
      {
        tipo: tipoFunzione([{ nome: "specie", tipo: TIPO_TESTO, opzionale: true }], TIPO_NUMERO),
        opzionale: false,
      },
    ],
    [
      "chiedi",
      {
        tipo: tipoFunzione(
          [
            { nome: "insieme", tipo: tipoLista(TIPO_QUALSIASI) },
            {
              nome: "azione",
              tipo: tipoFunzione([{ nome: "elemento", tipo: TIPO_QUALSIASI }], TIPO_VUOTO),
            },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    ["celle", { tipo: tipoFunzione([], tipoLista(tipoCella)), opzionale: false }],
    [
      "cella",
      {
        tipo: tipoFunzione(
          [
            { nome: "x", tipo: TIPO_NUMERO },
            { nome: "y", tipo: TIPO_NUMERO },
          ],
          tipoCella,
        ),
        opzionale: false,
      },
    ],
    [
      "diffondi",
      {
        tipo: tipoFunzione(
          [
            { nome: "chiave", tipo: TIPO_TESTO },
            { nome: "tasso", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "evapora",
      {
        tipo: tipoFunzione(
          [
            { nome: "chiave", tipo: TIPO_TESTO },
            { nome: "fattore", tipo: TIPO_NUMERO },
          ],
          TIPO_VUOTO,
        ),
        opzionale: false,
      },
    ],
    [
      "adOgniPasso",
      {
        tipo: tipoFunzione([{ nome: "azione", tipo: tipoFunzione([], TIPO_VUOTO) }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    ["eseguiPasso", { tipo: fnVuoto0, opzionale: false }],
    [
      "eseguiPassi",
      {
        tipo: tipoFunzione([{ nome: "numeroPassi", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    [
      "passiAlSecondo",
      {
        tipo: tipoFunzione([{ nome: "pps", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    ["ferma", { tipo: fnVuoto0, opzionale: false }],
    ["riprendi", { tipo: fnVuoto0, opzionale: false }],
    [
      "semeCasuale",
      {
        tipo: tipoFunzione([{ nome: "seme", tipo: TIPO_NUMERO }], TIPO_VUOTO),
        opzionale: false,
      },
    ],
    [
      "casualeTra",
      {
        tipo: tipoFunzione(
          [
            { nome: "minimo", tipo: TIPO_NUMERO },
            { nome: "massimo", tipo: TIPO_NUMERO },
          ],
          TIPO_NUMERO,
        ),
        opzionale: false,
      },
    ],
    [
      "interoCasuale",
      {
        tipo: tipoFunzione(
          [
            { nome: "minimo", tipo: TIPO_NUMERO },
            { nome: "massimo", tipo: TIPO_NUMERO },
          ],
          TIPO_NUMERO,
        ),
        opzionale: false,
      },
    ],
    [
      "scegliCasuale",
      {
        tipo: tipoFunzione([{ nome: "lista", tipo: tipoLista(TIPO_QUALSIASI) }], TIPO_QUALSIASI),
        opzionale: false,
      },
    ],
  ]);

  amb.dichiaraAlias("Cella", tipoCella);
  amb.dichiaraAlias("Agente", tipoAgente);
  amb.dichiara("Agenti", tipoOggetto(campiAgenti), false, true, true);
}
