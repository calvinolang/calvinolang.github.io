import {
  erroreControlloFuoriContesto,
  erroreIdentificatoreNonDichiarato,
  erroreRiassegnazioneCostante,
  erroreRidichiarazione,
  erroreSommaTestoENumero,
  erroreTipoGenerico,
  erroreTipoIncompatibile,
  erroreVariabileNonInizializzata,
  erroreVariabileSenzaTipoNeValore,
} from "../diagnostica/catalogo.js";
import { suggerisciSimile } from "../diagnostica/suggerimenti.js";
import { registraTipiAgenti } from "../agenti/tipiControllore.js";
import { registraTipiGrafica } from "../grafica/tipiControllore.js";
import type { Diagnostica } from "../diagnostica/tipi.js";
import type {
  Blocco,
  DichiarazioneFunzione,
  FunzioneEspressione,
  NodoEspressione,
  NodoIstruzione,
  NodoTipo,
  Programma,
} from "../sintassi/ast.js";
import { AmbienteTipi } from "./ambienteTipi.js";
import {
  TIPO_BOOLEANO,
  TIPO_NULLO,
  TIPO_NUMERO,
  TIPO_QUALSIASI,
  TIPO_TESTO,
  TIPO_VUOTO,
  eCompatibile,
  ePrimitivo,
  eQualsiasi,
  formattaTipo,
  tipoFunzione,
  tipoLista,
  tipoOggetto,
  tipoUnione,
  type CampoTipoRisolto,
  type ParametroTipoRisolto,
  type TipoCalvino,
  type TipoCalvinoFunzione,
} from "./rappresentazione.js";

export interface RisultatoControlloTipi {
  readonly errori: readonly Diagnostica[];
  readonly ambienteFinale: AmbienteTipi;
}

export function creaAmbienteTipiBase(): AmbienteTipi {
  const amb = new AmbienteTipi();

  amb.dichiara("stampa", tipoFunzione([], TIPO_VUOTO, TIPO_QUALSIASI), false, true, true);
  amb.dichiara(
    "inTesto",
    tipoFunzione([{ nome: "valore", tipo: TIPO_QUALSIASI }], TIPO_TESTO),
    false,
    true,
    true,
  );
  amb.dichiara(
    "inNumero",
    tipoFunzione([{ nome: "valore", tipo: TIPO_QUALSIASI }], TIPO_NUMERO),
    false,
    true,
    true,
  );
  amb.dichiara(
    "inBooleano",
    tipoFunzione([{ nome: "valore", tipo: TIPO_QUALSIASI }], TIPO_BOOLEANO),
    false,
    true,
    true,
  );
  amb.dichiara(
    "chiavi",
    tipoFunzione(
      [{ nome: "oggetto", tipo: tipoOggetto(new Map(), true) }],
      tipoLista(TIPO_TESTO),
    ),
    false,
    true,
    true,
  );
  amb.dichiara(
    "valori",
    tipoFunzione(
      [{ nome: "oggetto", tipo: tipoOggetto(new Map(), true) }],
      tipoLista(TIPO_QUALSIASI),
    ),
    false,
    true,
    true,
  );
  amb.dichiara(
    "intervallo",
    tipoFunzione(
      [
        { nome: "inizio", tipo: TIPO_NUMERO },
        { nome: "fine", tipo: TIPO_NUMERO },
        { nome: "passo", tipo: TIPO_NUMERO, opzionale: true },
      ],
      tipoLista(TIPO_NUMERO),
    ),
    false,
    true,
    true,
  );

  const fnNum1 = tipoFunzione([{ nome: "x", tipo: TIPO_NUMERO }], TIPO_NUMERO);
  const fnNum2 = tipoFunzione(
    [
      { nome: "a", tipo: TIPO_NUMERO },
      { nome: "b", tipo: TIPO_NUMERO },
    ],
    TIPO_NUMERO,
  );
  const fnNumVariadica = tipoFunzione(
    [{ nome: "a", tipo: TIPO_NUMERO }],
    TIPO_NUMERO,
    TIPO_NUMERO,
  );

  const campiMatematica = new Map<string, CampoTipoRisolto>([
    ["PI", { tipo: TIPO_NUMERO, opzionale: false }],
    ["E", { tipo: TIPO_NUMERO, opzionale: false }],
    ["radice", { tipo: fnNum1, opzionale: false }],
    ["potenza", { tipo: fnNum2, opzionale: false }],
    ["assoluto", { tipo: fnNum1, opzionale: false }],
    ["arrotonda", { tipo: fnNum1, opzionale: false }],
    ["pavimento", { tipo: fnNum1, opzionale: false }],
    ["soffitto", { tipo: fnNum1, opzionale: false }],
    ["minimo", { tipo: fnNumVariadica, opzionale: false }],
    ["massimo", { tipo: fnNumVariadica, opzionale: false }],
    ["seno", { tipo: fnNum1, opzionale: false }],
    ["coseno", { tipo: fnNum1, opzionale: false }],
    ["tangente", { tipo: fnNum1, opzionale: false }],
    ["logaritmo", { tipo: fnNum1, opzionale: false }],
    ["casuale", { tipo: tipoFunzione([], TIPO_NUMERO), opzionale: false }],
    ["divisioneIntera", { tipo: fnNum2, opzionale: false }],
  ]);
  amb.dichiara("Matematica", tipoOggetto(campiMatematica), false, true, true);
  registraTipiGrafica(amb);
  registraTipiAgenti(amb);

  return amb;
}

export function controllaProgramma(
  programma: Programma,
  sorgente: string,
  ambienteIniziale?: AmbienteTipi,
): RisultatoControlloTipi {
  const errori: Diagnostica[] = [];
  const ambienteRadice = ambienteIniziale ? ambienteIniziale.clona() : creaAmbienteTipiBase();

  interface ContestoFunzione {
    tipoRitornoAtteso?: TipoCalvino;
    tipiRitornati: TipoCalvino[];
  }

  const stackFunzioni: ContestoFunzione[] = [];
  let profonditaCicli = 0;
  let profonditaScegli = 0;

  function risolviTipo(nodo: NodoTipo, amb: AmbienteTipi, visti = new Set<string>()): TipoCalvino {
    switch (nodo.tipoNodo) {
      case "TipoPrimitivo":
        return { genere: "primitivo", nome: nodo.nome };
      case "TipoRiferimento": {
        if (visti.has(nodo.nome)) {
          return TIPO_QUALSIASI;
        }
        const alias = amb.cercaAlias(nodo.nome);
        if (!alias) {
          const simile = suggerisciSimile(nodo.nome, [
            ...amb.tuttiINomiAlias(),
            "numero",
            "testo",
            "booleano",
            "vuoto",
            "nullo",
            "qualsiasi",
            "Lista",
          ]);
          errori.push(
            erroreTipoGenerico(
              "TIP009",
              `Il tipo '${nodo.nome}' non è stato definito.`,
              simile
                ? `Forse intendevi '${simile}'? Altrimenti definiscilo prima con 'tipo ${nodo.nome} = ...'.`
                : `Definisci '${nodo.nome}' con 'tipo ${nodo.nome} = ...' oppure usa un tipo predefinito (numero, testo, booleano, Lista<...>).`,
              nodo.intervallo,
              sorgente,
            ),
          );
          return TIPO_QUALSIASI;
        }
        return alias;
      }
      case "TipoLista":
        return tipoLista(risolviTipo(nodo.elemento, amb, visti));
      case "TipoOggetto": {
        const campi = new Map<string, CampoTipoRisolto>();
        for (const c of nodo.campi) {
          campi.set(c.nome, {
            tipo: risolviTipo(c.tipo, amb, visti),
            opzionale: Boolean(c.opzionale),
          });
        }
        return tipoOggetto(campi);
      }
      case "TipoFunzione": {
        const parametri: ParametroTipoRisolto[] = nodo.parametri.map((p) => ({
          nome: p.nome,
          tipo: risolviTipo(p.tipo, amb, visti),
        }));
        const ritorno = risolviTipo(nodo.ritorno, amb, visti);
        return tipoFunzione(parametri, ritorno);
      }
      case "TipoUnione":
        return tipoUnione(nodo.membri.map((m) => risolviTipo(m, amb, visti)));
    }
  }

  function registraDichiarazioniAlzate(
    istruzioni: readonly NodoIstruzione[],
    amb: AmbienteTipi,
  ): void {
    // 1. Alias di tipo
    for (const istr of istruzioni) {
      if (istr.tipoNodo === "DichiarazioneTipo") {
        const tipoRisolto = risolviTipo(istr.definizione, amb);
        if (!amb.dichiaraAlias(istr.nome, tipoRisolto)) {
          errori.push(erroreRidichiarazione(istr.nome, istr.intervallo, sorgente));
        }
      }
    }
    // 2. Firme funzioni nominate (per ricorsione e mutua ricorsione)
    for (const istr of istruzioni) {
      if (istr.tipoNodo === "DichiarazioneFunzione") {
        const firma = costruisciFirmaFunzione(istr, amb);
        if (!amb.dichiara(istr.nome, firma, false, true)) {
          errori.push(erroreRidichiarazione(istr.nome, istr.intervallo, sorgente));
        }
      }
    }
  }

  function costruisciFirmaFunzione(
    fn: DichiarazioneFunzione,
    amb: AmbienteTipi,
  ): TipoCalvinoFunzione {
    const parametri: ParametroTipoRisolto[] = fn.parametri.map((p) => ({
      nome: p.nome,
      tipo: p.tipoAnnotato ? risolviTipo(p.tipoAnnotato, amb) : TIPO_QUALSIASI,
    }));
    const ritorno = fn.tipoRitorno ? risolviTipo(fn.tipoRitorno, amb) : TIPO_QUALSIASI;
    return tipoFunzione(parametri, ritorno);
  }

  function controllaListaIstruzioni(
    istruzioni: readonly NodoIstruzione[],
    amb: AmbienteTipi,
  ): void {
    registraDichiarazioniAlzate(istruzioni, amb);
    for (const istr of istruzioni) {
      controllaIstruzione(istr, amb);
    }
  }

  function controllaBlocco(blocco: Blocco, ambGenitore: AmbienteTipi): void {
    const ambLocale = new AmbienteTipi(ambGenitore);
    controllaListaIstruzioni(blocco.istruzioni, ambLocale);
  }

  function controllaIstruzione(istr: NodoIstruzione, amb: AmbienteTipi): void {
    switch (istr.tipoNodo) {
      case "DichiarazioneTipo":
        // Già registrato nella fase di hoisting
        return;

      case "DichiarazioneVariabile": {
        const tipoDichiarato = istr.tipoAnnotato ? risolviTipo(istr.tipoAnnotato, amb) : undefined;
        let tipoFinale: TipoCalvino;
        let inizializzata = false;

        if (istr.inizializzatore) {
          const tipoInit = controllaEspressione(istr.inizializzatore, amb, tipoDichiarato);
          inizializzata = true;
          if (tipoDichiarato) {
            if (!eCompatibile(tipoInit, tipoDichiarato)) {
              errori.push(
                erroreTipoIncompatibile(
                  `Non posso assegnare un valore di tipo '${formattaTipo(tipoInit)}' a ${istr.mutabile ? "una variabile" : "una costante"} di tipo '${formattaTipo(tipoDichiarato)}'.`,
                  `Usa un valore di tipo '${formattaTipo(tipoDichiarato)}' oppure cambia l'annotazione di tipo in '${formattaTipo(tipoInit)}'.`,
                  istr.inizializzatore.intervallo,
                  sorgente,
                ),
              );
            }
            tipoFinale = tipoDichiarato;
          } else {
            tipoFinale = tipoInit;
          }
        } else {
          if (!tipoDichiarato) {
            if (istr.mutabile) {
              errori.push(erroreVariabileSenzaTipoNeValore(istr.nome, istr.intervallo, sorgente));
            }
            tipoFinale = TIPO_QUALSIASI;
          } else {
            tipoFinale = tipoDichiarato;
          }
        }

        if (!amb.dichiara(istr.nome, tipoFinale, istr.mutabile, inizializzata)) {
          errori.push(erroreRidichiarazione(istr.nome, istr.intervallo, sorgente));
        }
        return;
      }

      case "DichiarazioneFunzione": {
        const firmaRegistrata = amb.cercaLocale(istr.nome)?.tipo as TipoCalvinoFunzione | undefined;
        const tipoRitornoAtteso = istr.tipoRitorno
          ? risolviTipo(istr.tipoRitorno, amb)
          : undefined;
        const ambCorpo = new AmbienteTipi(amb);

        for (let i = 0; i < istr.parametri.length; i++) {
          const p = istr.parametri[i];
          const tipoParam = firmaRegistrata?.parametri[i]?.tipo ?? TIPO_QUALSIASI;
          if (!ambCorpo.dichiara(p.nome, tipoParam, true, true)) {
            errori.push(erroreRidichiarazione(p.nome, p.intervallo, sorgente));
          }
        }

        const ctx: ContestoFunzione = {
          tipoRitornoAtteso,
          tipiRitornati: [],
        };
        const cicliPrecedenti = profonditaCicli;
        const scegliPrecedenti = profonditaScegli;
        profonditaCicli = 0;
        profonditaScegli = 0;
        stackFunzioni.push(ctx);
        try {
          controllaListaIstruzioni(istr.corpo.istruzioni, ambCorpo);
        } finally {
          stackFunzioni.pop();
          profonditaCicli = cicliPrecedenti;
          profonditaScegli = scegliPrecedenti;
        }

        // Se la funzione non aveva tipo di ritorno annotato, raffina la firma inferita
        if (!tipoRitornoAtteso && firmaRegistrata) {
          const ritornoInferito =
            ctx.tipiRitornati.length === 0 ? TIPO_VUOTO : tipoUnione(ctx.tipiRitornati);
          amb.aggiornaDichiarazione(
            istr.nome,
            tipoFunzione(firmaRegistrata.parametri, ritornoInferito),
            false,
            true,
          );
        }
        return;
      }

      case "Blocco":
        controllaBlocco(istr, amb);
        return;

      case "IstruzioneEspressione":
        controllaEspressione(istr.espressione, amb);
        return;

      case "IstruzioneSe": {
        const tipoCond = controllaEspressione(istr.condizione, amb);
        verificaBooleano(tipoCond, istr.condizione, "nella condizione di 'se'");
        controllaBlocco(istr.ramoVero, amb);
        if (istr.ramoFalso) {
          if (istr.ramoFalso.tipoNodo === "Blocco") {
            controllaBlocco(istr.ramoFalso, amb);
          } else {
            controllaIstruzione(istr.ramoFalso, amb);
          }
        }
        return;
      }

      case "IstruzioneScegli": {
        controllaEspressione(istr.discriminante, amb);
        profonditaScegli++;
        for (const caso of istr.casi) {
          controllaEspressione(caso.valore, amb);
          const ambCaso = new AmbienteTipi(amb);
          controllaListaIstruzioni(caso.istruzioni, ambCaso);
        }
        if (istr.predefinito) {
          const ambPred = new AmbienteTipi(amb);
          controllaListaIstruzioni(istr.predefinito, ambPred);
        }
        profonditaScegli--;
        return;
      }

      case "IstruzioneMentre": {
        const tipoCond = controllaEspressione(istr.condizione, amb);
        verificaBooleano(tipoCond, istr.condizione, "nella condizione di 'mentre'");
        profonditaCicli++;
        controllaBlocco(istr.corpo, amb);
        profonditaCicli--;
        return;
      }

      case "IstruzionePerClassico": {
        const ambPer = new AmbienteTipi(amb);
        if (istr.inizializzazione) {
          if (istr.inizializzazione.tipoNodo === "DichiarazioneVariabile") {
            controllaIstruzione(istr.inizializzazione, ambPer);
          } else {
            controllaEspressione(istr.inizializzazione, ambPer);
          }
        }
        if (istr.condizione) {
          const tipoCond = controllaEspressione(istr.condizione, ambPer);
          verificaBooleano(tipoCond, istr.condizione, "nella condizione del ciclo 'per'");
        }
        if (istr.aggiornamento) {
          controllaEspressione(istr.aggiornamento, ambPer);
        }
        profonditaCicli++;
        controllaBlocco(istr.corpo, ambPer);
        profonditaCicli--;
        return;
      }

      case "IstruzionePerIterazione": {
        const tipoColl = controllaEspressione(istr.collezione, amb);
        const ambPer = new AmbienteTipi(amb);
        let tipoElemento: TipoCalvino = TIPO_QUALSIASI;

        if (istr.modalita === "di") {
          if (tipoColl.genere === "lista") {
            tipoElemento = tipoColl.elemento;
          } else if (ePrimitivo(tipoColl, "testo")) {
            tipoElemento = TIPO_TESTO;
          } else if (!eQualsiasi(tipoColl)) {
            errori.push(
              erroreTipoIncompatibile(
                `Non posso iterare con 'di' su un valore di tipo '${formattaTipo(tipoColl)}'.`,
                "Usa 'per (costante x di collezione)' con una Lista o un testo, oppure 'in' per le chiavi di un oggetto.",
                istr.collezione.intervallo,
                sorgente,
              ),
            );
          }
        } else {
          // modalita === "in"
          if (tipoColl.genere !== "oggetto" && !eQualsiasi(tipoColl)) {
            errori.push(
              erroreTipoIncompatibile(
                `Non posso iterare le chiavi con 'in' su un valore di tipo '${formattaTipo(tipoColl)}'.`,
                "Usa 'per (costante k in oggetto)' su un oggetto semplice, oppure 'di' per gli elementi di una lista.",
                istr.collezione.intervallo,
                sorgente,
              ),
            );
          }
          tipoElemento = TIPO_TESTO;
        }

        ambPer.dichiara(istr.nomeVariabile, tipoElemento, istr.mutabile, true);
        profonditaCicli++;
        controllaBlocco(istr.corpo, ambPer);
        profonditaCicli--;
        return;
      }

      case "IstruzioneRitorna": {
        if (stackFunzioni.length === 0) {
          errori.push(erroreControlloFuoriContesto("ritorna", istr.intervallo, sorgente));
          return;
        }
        const ctx = stackFunzioni[stackFunzioni.length - 1];
        const tipoVal = istr.valore
          ? controllaEspressione(istr.valore, amb, ctx.tipoRitornoAtteso)
          : TIPO_VUOTO;
        ctx.tipiRitornati.push(tipoVal);

        if (ctx.tipoRitornoAtteso && !eCompatibile(tipoVal, ctx.tipoRitornoAtteso)) {
          errori.push(
            erroreTipoIncompatibile(
              `La funzione deve restituire '${formattaTipo(ctx.tipoRitornoAtteso)}', ma qui restituisce '${formattaTipo(tipoVal)}'.`,
              `Restituisci un valore di tipo '${formattaTipo(ctx.tipoRitornoAtteso)}' oppure aggiorna il tipo di ritorno della funzione.`,
              istr.intervallo,
              sorgente,
            ),
          );
        }
        return;
      }

      case "IstruzioneInterrompi":
        if (profonditaCicli === 0 && profonditaScegli === 0) {
          errori.push(erroreControlloFuoriContesto("interrompi", istr.intervallo, sorgente));
        }
        return;

      case "IstruzioneContinua":
        if (profonditaCicli === 0) {
          errori.push(erroreControlloFuoriContesto("continua", istr.intervallo, sorgente));
        }
        return;

      case "IstruzioneProva": {
        controllaBlocco(istr.bloccoProva, amb);
        if (istr.bloccoCattura) {
          const ambCat = new AmbienteTipi(amb);
          if (istr.nomeErrore) {
            ambCat.dichiara(istr.nomeErrore, TIPO_QUALSIASI, false, true);
          }
          controllaListaIstruzioni(istr.bloccoCattura.istruzioni, ambCat);
        }
        if (istr.bloccoInfine) {
          controllaBlocco(istr.bloccoInfine, amb);
        }
        return;
      }

      case "IstruzioneLancia":
        controllaEspressione(istr.espressione, amb);
        return;
    }
  }

  function verificaBooleano(
    tipo: TipoCalvino,
    nodo: NodoEspressione,
    contestoDescrizione: string,
  ): void {
    if (!eQualsiasi(tipo) && !ePrimitivo(tipo, "booleano")) {
      errori.push(
        erroreTipoIncompatibile(
          `Atteso un valore 'booleano' ('vero' o 'falso') ${contestoDescrizione}, ma ho trovato '${formattaTipo(tipo)}'.`,
          "Usa un confronto (es. x > 0, nome == \"Ada\") o una variabile di tipo 'booleano'.",
          nodo.intervallo,
          sorgente,
        ),
      );
    }
  }

  function controllaEspressione(
    expr: NodoEspressione,
    amb: AmbienteTipi,
    tipoAtteso?: TipoCalvino,
  ): TipoCalvino {
    switch (expr.tipoNodo) {
      case "Letterale":
        switch (expr.tipoLetterale) {
          case "numero":
            return TIPO_NUMERO;
          case "testo":
            return TIPO_TESTO;
          case "booleano":
            return TIPO_BOOLEANO;
          case "nullo":
            return TIPO_NULLO;
        }

      case "TestoInterpolato": {
        for (const parte of expr.parti) {
          if (typeof parte !== "string") {
            controllaEspressione(parte, amb);
          }
        }
        return TIPO_TESTO;
      }

      case "Identificatore": {
        const voce = amb.cerca(expr.nome);
        if (!voce) {
          const simile = suggerisciSimile(expr.nome, amb.tuttiINomiSimboli());
          errori.push(
            erroreIdentificatoreNonDichiarato(expr.nome, simile, expr.intervallo, sorgente),
          );
          return TIPO_QUALSIASI;
        }
        if (!voce.inizializzata) {
          errori.push(erroreVariabileNonInizializzata(expr.nome, expr.intervallo, sorgente));
        }
        return voce.tipo;
      }

      case "ListaLetterale": {
        if (expr.elementi.length === 0) {
          if (tipoAtteso && tipoAtteso.genere === "lista") {
            return tipoAtteso;
          }
          return tipoLista(TIPO_QUALSIASI);
        }
        const tipoElementoAtteso =
          tipoAtteso && tipoAtteso.genere === "lista" ? tipoAtteso.elemento : undefined;
        const tipiElementi = expr.elementi.map((el) =>
          controllaEspressione(el, amb, tipoElementoAtteso),
        );
        return tipoLista(tipoUnione(tipiElementi));
      }

      case "OggettoLetterale": {
        const campi = new Map<string, CampoTipoRisolto>();
        for (const prop of expr.proprieta) {
          const tipoCampoAtteso =
            tipoAtteso && tipoAtteso.genere === "oggetto"
              ? tipoAtteso.campi.get(prop.chiave)?.tipo
              : undefined;
          const tipoVal = controllaEspressione(prop.valore, amb, tipoCampoAtteso);
          campi.set(prop.chiave, { tipo: tipoVal, opzionale: false });
        }
        return tipoOggetto(campi);
      }

      case "FunzioneEspressione":
        return controllaFunzioneEspressione(expr, amb, tipoAtteso);

      case "EspressioneUnaria": {
        const tipoOp = controllaEspressione(expr.operando, amb);
        if (expr.operatore === "tipoDi") {
          return TIPO_TESTO;
        }
        if (expr.operatore === "non") {
          verificaBooleano(tipoOp, expr.operando, "dopo l'operatore logico 'non'");
          return TIPO_BOOLEANO;
        }
        // '-' o '+' unario
        if (!eQualsiasi(tipoOp) && !ePrimitivo(tipoOp, "numero")) {
          errori.push(
            erroreTipoIncompatibile(
              `L'operatore '${expr.operatore}' richiede un 'numero', ma ho trovato '${formattaTipo(tipoOp)}'.`,
              "Applica il segno solo a valori numerici (o converti prima con 'inNumero(...)').",
              expr.intervallo,
              sorgente,
            ),
          );
        }
        return TIPO_NUMERO;
      }

      case "EspressioneBinaria": {
        const tipoSin = controllaEspressione(expr.sinistra, amb);
        const tipoDes = controllaEspressione(expr.destra, amb);

        if (expr.operatore === "e" || expr.operatore === "o") {
          verificaBooleano(tipoSin, expr.sinistra, `a sinistra di '${expr.operatore}'`);
          verificaBooleano(tipoDes, expr.destra, `a destra di '${expr.operatore}'`);
          return TIPO_BOOLEANO;
        }

        if (expr.operatore === "==" || expr.operatore === "!=") {
          return TIPO_BOOLEANO;
        }

        if (
          expr.operatore === "<" ||
          expr.operatore === "<=" ||
          expr.operatore === ">" ||
          expr.operatore === ">="
        ) {
          const entrambiNum =
            (eQualsiasi(tipoSin) || ePrimitivo(tipoSin, "numero")) &&
            (eQualsiasi(tipoDes) || ePrimitivo(tipoDes, "numero"));
          const entrambiTesto =
            (eQualsiasi(tipoSin) || ePrimitivo(tipoSin, "testo")) &&
            (eQualsiasi(tipoDes) || ePrimitivo(tipoDes, "testo"));
          if (!entrambiNum && !entrambiTesto) {
            errori.push(
              erroreTipoIncompatibile(
                `Non posso confrontare '${formattaTipo(tipoSin)}' e '${formattaTipo(tipoDes)}' con '${expr.operatore}'.`,
                "Confronta due numeri tra loro oppure due testi tra loro.",
                expr.intervallo,
                sorgente,
              ),
            );
          }
          return TIPO_BOOLEANO;
        }

        if (expr.operatore === "+") {
          if (eQualsiasi(tipoSin) && eQualsiasi(tipoDes)) return TIPO_QUALSIASI;
          if (eQualsiasi(tipoSin)) {
            if (ePrimitivo(tipoDes, "numero") || ePrimitivo(tipoDes, "testo")) return tipoDes;
            errori.push(
              erroreSommaTestoENumero(
                formattaTipo(tipoSin),
                formattaTipo(tipoDes),
                expr.intervallo,
                sorgente,
              ),
            );
            return TIPO_QUALSIASI;
          }
          if (eQualsiasi(tipoDes)) {
            if (ePrimitivo(tipoSin, "numero") || ePrimitivo(tipoSin, "testo")) return tipoSin;
            errori.push(
              erroreSommaTestoENumero(
                formattaTipo(tipoSin),
                formattaTipo(tipoDes),
                expr.intervallo,
                sorgente,
              ),
            );
            return TIPO_QUALSIASI;
          }
          if (ePrimitivo(tipoSin, "numero") && ePrimitivo(tipoDes, "numero")) {
            return TIPO_NUMERO;
          }
          if (ePrimitivo(tipoSin, "testo") && ePrimitivo(tipoDes, "testo")) {
            return TIPO_TESTO;
          }
          errori.push(
            erroreSommaTestoENumero(
              formattaTipo(tipoSin),
              formattaTipo(tipoDes),
              expr.intervallo,
              sorgente,
            ),
          );
          return TIPO_QUALSIASI;
        }

        // Operatori aritmetici: -, *, /, %, **
        if (
          (!eQualsiasi(tipoSin) && !ePrimitivo(tipoSin, "numero")) ||
          (!eQualsiasi(tipoDes) && !ePrimitivo(tipoDes, "numero"))
        ) {
          errori.push(
            erroreTipoIncompatibile(
              `L'operatore '${expr.operatore}' richiede due valori di tipo 'numero', ma ho trovato '${formattaTipo(tipoSin)}' e '${formattaTipo(tipoDes)}'.`,
              "Usa solo numeri con gli operatori aritmetici (o converti un testo con 'inNumero(...)').",
              expr.intervallo,
              sorgente,
            ),
          );
        }
        return TIPO_NUMERO;
      }

      case "EspressioneTernaria": {
        const tipoCond = controllaEspressione(expr.condizione, amb);
        verificaBooleano(tipoCond, expr.condizione, "nell'operatore ternario '? :'");
        const tVero = controllaEspressione(expr.seVero, amb, tipoAtteso);
        const tFalso = controllaEspressione(expr.seFalso, amb, tipoAtteso);
        return tipoUnione([tVero, tFalso]);
      }

      case "Assegnazione": {
        if (expr.bersaglio.tipoNodo === "Identificatore") {
          const nome = expr.bersaglio.nome;
          const voce = amb.cerca(nome);
          if (!voce) {
            const simile = suggerisciSimile(nome, amb.tuttiINomiSimboli());
            errori.push(
              erroreIdentificatoreNonDichiarato(nome, simile, expr.bersaglio.intervallo, sorgente),
            );
            controllaEspressione(expr.valore, amb);
            return TIPO_QUALSIASI;
          }
          if (!voce.mutabile) {
            errori.push(erroreRiassegnazioneCostante(nome, expr.bersaglio.intervallo, sorgente));
            controllaEspressione(expr.valore, amb);
            return voce.tipo;
          }
          if (expr.operatore !== "=" && !voce.inizializzata) {
            errori.push(erroreVariabileNonInizializzata(nome, expr.bersaglio.intervallo, sorgente));
          }
          const tipoVal = controllaEspressione(expr.valore, amb, voce.tipo);
          verificaAssegnazioneOperatore(voce.tipo, tipoVal, expr.operatore, expr.intervallo, nome);
          amb.marcaInizializzata(nome);
          return voce.tipo;
        }

        if (expr.bersaglio.tipoNodo === "AccessoIndice") {
          const tipoOgg = controllaEspressione(expr.bersaglio.oggetto, amb);
          const tipoIdx = controllaEspressione(expr.bersaglio.indice, amb);
          if (!eQualsiasi(tipoIdx) && !ePrimitivo(tipoIdx, "numero")) {
            errori.push(
              erroreTipoIncompatibile(
                `L'indice di una lista deve essere un 'numero', non '${formattaTipo(tipoIdx)}'.`,
                "Usa un numero intero a partire da 0 (es. lista[0]).",
                expr.bersaglio.indice.intervallo,
                sorgente,
              ),
            );
          }
          if (ePrimitivo(tipoOgg, "testo")) {
            errori.push(
              erroreTipoIncompatibile(
                "Non è possibile modificare un singolo carattere di un 'testo' sul posto.",
                "I testi sono immutabili: crea un nuovo testo con '.sostituisci(...)' o concatenazione.",
                expr.bersaglio.intervallo,
                sorgente,
              ),
            );
            controllaEspressione(expr.valore, amb);
            return TIPO_TESTO;
          }
          const tipoEl = tipoOgg.genere === "lista" ? tipoOgg.elemento : TIPO_QUALSIASI;
          const tipoVal = controllaEspressione(expr.valore, amb, tipoEl);
          verificaAssegnazioneOperatore(tipoEl, tipoVal, expr.operatore, expr.intervallo);
          return tipoEl;
        }

        // AccessoProprieta
        const tipoOgg = controllaEspressione(expr.bersaglio.oggetto, amb);
        if (tipoOgg.genere === "oggetto") {
          const campo = tipoOgg.campi.get(expr.bersaglio.proprieta);
          const tipoVal = controllaEspressione(expr.valore, amb, campo?.tipo);
          if (campo) {
            verificaAssegnazioneOperatore(campo.tipo, tipoVal, expr.operatore, expr.intervallo);
            return campo.tipo;
          }
          return tipoVal;
        }
        const tipoVal = controllaEspressione(expr.valore, amb);
        if (
          !eQualsiasi(tipoOgg) &&
          !(
            tipoOgg.genere === "unione" &&
            tipoOgg.membri.every((m) => eQualsiasi(m) || m.genere === "oggetto")
          )
        ) {
          const suggerimento =
            tipoOgg.genere === "lista"
              ? "Le proprietà delle liste (come '.lunghezza') sono di sola lettura. Per modificare una lista usa '.aggiungi(...)', '.rimuoviUltimo()' o 'lista[i] = ...'."
              : ePrimitivo(tipoOgg, "testo")
                ? "I testi e le loro proprietà (come '.lunghezza') sono immutabili: crea un nuovo testo con i metodi disponibili."
                : "Puoi assegnare proprietà con '.' solo su oggetti semplici (es. persona.nome = \"Ada\").";
          errori.push(
            erroreTipoIncompatibile(
              `Non posso assegnare la proprietà '.${expr.bersaglio.proprieta}' su un valore di tipo '${formattaTipo(tipoOgg)}'.`,
              suggerimento,
              expr.bersaglio.intervallo,
              sorgente,
            ),
          );
        }
        return tipoVal;
      }

      case "AccessoProprieta": {
        const tipoOgg = controllaEspressione(expr.oggetto, amb);
        return risolviTipoProprieta(tipoOgg, expr.proprieta, expr.intervallo);
      }

      case "AccessoIndice": {
        const tipoOgg = controllaEspressione(expr.oggetto, amb);
        const tipoIdx = controllaEspressione(expr.indice, amb);
        if (!eQualsiasi(tipoIdx) && !ePrimitivo(tipoIdx, "numero")) {
          errori.push(
            erroreTipoIncompatibile(
              `L'indice deve essere un 'numero', ma ho trovato '${formattaTipo(tipoIdx)}'.`,
              "Usa un numero intero a partire da 0 (es. elementi[0]).",
              expr.indice.intervallo,
              sorgente,
            ),
          );
        }
        if (tipoOgg.genere === "lista") {
          return tipoOgg.elemento;
        }
        if (ePrimitivo(tipoOgg, "testo")) {
          return TIPO_TESTO;
        }
        if (!eQualsiasi(tipoOgg)) {
          errori.push(
            erroreTipoIncompatibile(
              `Non posso usare l'accesso per indice '[...]' su un valore di tipo '${formattaTipo(tipoOgg)}'.`,
              "L'accesso per indice funziona solo su liste e testi.",
              expr.intervallo,
              sorgente,
            ),
          );
        }
        return TIPO_QUALSIASI;
      }

      case "Chiamata": {
        let tipoRicevitore: TipoCalvino | undefined;
        let tipoChiamato: TipoCalvino;
        if (expr.chiamato.tipoNodo === "AccessoProprieta") {
          tipoRicevitore = controllaEspressione(expr.chiamato.oggetto, amb);
          tipoChiamato = risolviTipoProprieta(
            tipoRicevitore,
            expr.chiamato.proprieta,
            expr.chiamato.intervallo,
          );
        } else {
          tipoChiamato = controllaEspressione(expr.chiamato, amb);
        }
        if (eQualsiasi(tipoChiamato)) {
          for (const arg of expr.argomenti) {
            controllaEspressione(arg, amb);
          }
          return TIPO_QUALSIASI;
        }
        if (tipoChiamato.genere !== "funzione") {
          errori.push(
            erroreTipoIncompatibile(
              `Non posso chiamare un valore di tipo '${formattaTipo(tipoChiamato)}' come se fosse una funzione.`,
              "Controlla il nome della funzione o verifica di non aver aggiunto '()' a una variabile.",
              expr.chiamato.intervallo,
              sorgente,
            ),
          );
          for (const arg of expr.argomenti) {
            controllaEspressione(arg, amb);
          }
          return TIPO_QUALSIASI;
        }

        const minArg = tipoChiamato.parametri.filter((p) => !p.opzionale).length;
        const maxArg = tipoChiamato.variadico
          ? Number.POSITIVE_INFINITY
          : tipoChiamato.parametri.length;

        if (expr.argomenti.length < minArg || expr.argomenti.length > maxArg) {
          const attesi =
            minArg === maxArg
              ? `${minArg}`
              : maxArg === Number.POSITIVE_INFINITY
                ? `almeno ${minArg}`
                : `da ${minArg} a ${maxArg}`;
          errori.push(
            erroreTipoIncompatibile(
              `Numero di argomenti non valido: la funzione attende ${attesi} argomenti, ma ne hai passati ${expr.argomenti.length}.`,
              "Controlla quanti parametri accetta la funzione e aggiorna la chiamata.",
              expr.intervallo,
              sorgente,
            ),
          );
        }

        const tipiArgomenti: TipoCalvino[] = [];
        for (let i = 0; i < expr.argomenti.length; i++) {
          const arg = expr.argomenti[i];
          const tipoParamAtteso =
            i < tipoChiamato.parametri.length
              ? tipoChiamato.parametri[i].tipo
              : tipoChiamato.variadico;
          const tipoArg = controllaEspressione(arg, amb, tipoParamAtteso);
          tipiArgomenti.push(tipoArg);
          if (tipoParamAtteso && !eCompatibile(tipoArg, tipoParamAtteso)) {
            errori.push(
              erroreTipoIncompatibile(
                `L'argomento ${i + 1} ha tipo '${formattaTipo(tipoArg)}', ma la funzione attende '${formattaTipo(tipoParamAtteso)}'.`,
                `Passa un valore di tipo '${formattaTipo(tipoParamAtteso)}' come argomento ${i + 1}.`,
                arg.intervallo,
                sorgente,
              ),
            );
          }
        }

        // Affina il tipo di ritorno per `.mappa(fn)` e `.riduci(fn, iniziale)` sulle liste
        if (
          expr.chiamato.tipoNodo === "AccessoProprieta" &&
          tipoRicevitore?.genere === "lista"
        ) {
          if (expr.chiamato.proprieta === "mappa" && tipiArgomenti.length === 1) {
            const tipoCb = tipiArgomenti[0];
            if (tipoCb.genere === "funzione") {
              return tipoLista(tipoCb.ritorno);
            }
          }
          if (expr.chiamato.proprieta === "riduci" && tipiArgomenti.length === 2) {
            return tipiArgomenti[1];
          }
        }

        return tipoChiamato.ritorno;
      }
    }
  }

  function controllaFunzioneEspressione(
    expr: FunzioneEspressione,
    amb: AmbienteTipi,
    tipoAtteso?: TipoCalvino,
  ): TipoCalvinoFunzione {
    const fnAttesa = tipoAtteso && tipoAtteso.genere === "funzione" ? tipoAtteso : undefined;
    const ambCorpo = new AmbienteTipi(amb);
    const parametri: ParametroTipoRisolto[] = [];

    for (let i = 0; i < expr.parametri.length; i++) {
      const p = expr.parametri[i];
      const tipoParam = p.tipoAnnotato
        ? risolviTipo(p.tipoAnnotato, amb)
        : (fnAttesa?.parametri[i]?.tipo ?? TIPO_QUALSIASI);
      parametri.push({ nome: p.nome, tipo: tipoParam });
      ambCorpo.dichiara(p.nome, tipoParam, true, true);
    }

    const tipoRitornoAtteso = expr.tipoRitorno
      ? risolviTipo(expr.tipoRitorno, amb)
      : fnAttesa?.ritorno;

    const cicliPrecedenti = profonditaCicli;
    const scegliPrecedenti = profonditaScegli;
    profonditaCicli = 0;
    profonditaScegli = 0;

    try {
      if (expr.corpo.tipoNodo === "Blocco") {
        const ctx: ContestoFunzione = {
          tipoRitornoAtteso: expr.tipoRitorno ? tipoRitornoAtteso : undefined,
          tipiRitornati: [],
        };
        stackFunzioni.push(ctx);
        try {
          controllaListaIstruzioni(expr.corpo.istruzioni, ambCorpo);
        } finally {
          stackFunzioni.pop();
        }

        const ritorno = expr.tipoRitorno
          ? tipoRitornoAtteso!
          : ctx.tipiRitornati.length === 0
            ? TIPO_VUOTO
            : tipoUnione(ctx.tipiRitornati);
        return tipoFunzione(parametri, ritorno);
      }

      const tipoCorpo = controllaEspressione(expr.corpo, ambCorpo, tipoRitornoAtteso);
      if (expr.tipoRitorno && tipoRitornoAtteso && !eCompatibile(tipoCorpo, tipoRitornoAtteso)) {
        errori.push(
          erroreTipoIncompatibile(
            `La funzione freccia deve restituire '${formattaTipo(tipoRitornoAtteso)}', ma restituisce '${formattaTipo(tipoCorpo)}'.`,
            `Restituisci un valore di tipo '${formattaTipo(tipoRitornoAtteso)}'.`,
            expr.corpo.intervallo,
            sorgente,
          ),
        );
      }
      return tipoFunzione(parametri, expr.tipoRitorno ? tipoRitornoAtteso! : tipoCorpo);
    } finally {
      profonditaCicli = cicliPrecedenti;
      profonditaScegli = scegliPrecedenti;
    }
  }

  function verificaAssegnazioneOperatore(
    tipoBersaglio: TipoCalvino,
    tipoVal: TipoCalvino,
    operatore: "=" | "+=" | "-=" | "*=" | "/=",
    intervallo: NodoEspressione["intervallo"],
    nomeVariabile?: string,
  ): void {
    if (operatore === "=") {
      if (!eCompatibile(tipoVal, tipoBersaglio)) {
        const msg = nomeVariabile
          ? `Non posso assegnare un valore di tipo '${formattaTipo(tipoVal)}' alla variabile '${nomeVariabile}' di tipo '${formattaTipo(tipoBersaglio)}'.`
          : `Non posso assegnare un valore di tipo '${formattaTipo(tipoVal)}' dove è atteso '${formattaTipo(tipoBersaglio)}'.`;
        const sugg = nomeVariabile
          ? `Usa un valore di tipo '${formattaTipo(tipoBersaglio)}' oppure annota la variabile con un'unione (es. variabile ${nomeVariabile}: ${formattaTipo(tipoBersaglio)} | ${formattaTipo(tipoVal)} = ...).`
          : `Usa un valore di tipo '${formattaTipo(tipoBersaglio)}'.`;
        errori.push(erroreTipoIncompatibile(msg, sugg, intervallo, sorgente));
      }
      return;
    }

    if (operatore === "+=") {
      const okNum =
        (eQualsiasi(tipoBersaglio) || ePrimitivo(tipoBersaglio, "numero")) &&
        (eQualsiasi(tipoVal) || ePrimitivo(tipoVal, "numero"));
      const okTesto =
        (eQualsiasi(tipoBersaglio) || ePrimitivo(tipoBersaglio, "testo")) &&
        (eQualsiasi(tipoVal) || ePrimitivo(tipoVal, "testo"));
      if (!okNum && !okTesto) {
        errori.push(
          erroreSommaTestoENumero(
            formattaTipo(tipoBersaglio),
            formattaTipo(tipoVal),
            intervallo,
            sorgente,
          ),
        );
      }
      return;
    }

    // -=, *=, /=
    if (
      (!eQualsiasi(tipoBersaglio) && !ePrimitivo(tipoBersaglio, "numero")) ||
      (!eQualsiasi(tipoVal) && !ePrimitivo(tipoVal, "numero"))
    ) {
      errori.push(
        erroreTipoIncompatibile(
          `L'operatore '${operatore}' richiede valori di tipo 'numero', ma ho trovato '${formattaTipo(tipoBersaglio)}' e '${formattaTipo(tipoVal)}'.`,
          "Usa solo numeri con questo operatore di assegnazione.",
          intervallo,
          sorgente,
        ),
      );
    }
  }

  function risolviTipoProprieta(
    tipoOgg: TipoCalvino,
    proprieta: string,
    intervallo: NodoEspressione["intervallo"],
  ): TipoCalvino {
    if (eQualsiasi(tipoOgg)) {
      return TIPO_QUALSIASI;
    }

    if (ePrimitivo(tipoOgg, "testo")) {
      const metodiTesto = ottieniMetodiTesto();
      const trovato = metodiTesto.get(proprieta);
      if (trovato) return trovato;
      const simile = suggerisciSimile(proprieta, [...metodiTesto.keys()]);
      errori.push(
        erroreTipoGenerico(
          "TIP010",
          `Il tipo 'testo' non ha la proprietà o il metodo '.${proprieta}'.`,
          simile
            ? `Forse intendevi '.${simile}'?`
            : "I metodi disponibili sui testi sono: lunghezza, maiuscolo, minuscolo, sottotesto, posizioneDi, sostituisci, inverti, dividi, contiene, pulisci.",
          intervallo,
          sorgente,
        ),
      );
      return TIPO_QUALSIASI;
    }

    if (tipoOgg.genere === "lista") {
      const metodiLista = ottieniMetodiLista(tipoOgg.elemento);
      const trovato = metodiLista.get(proprieta);
      if (trovato) return trovato;
      const simile = suggerisciSimile(proprieta, [...metodiLista.keys()]);
      errori.push(
        erroreTipoGenerico(
          "TIP010",
          `Il tipo 'Lista' non ha la proprietà o il metodo '.${proprieta}'.`,
          simile
            ? `Forse intendevi '.${simile}'?`
            : "I metodi disponibili sulle liste sono: lunghezza, aggiungi, rimuoviUltimo, mappa, filtra, riduci, perOgni, trova, contiene, inverti, ordina, unisci, fetta.",
          intervallo,
          sorgente,
        ),
      );
      return TIPO_QUALSIASI;
    }

    if (tipoOgg.genere === "oggetto") {
      const campo = tipoOgg.campi.get(proprieta);
      if (campo) return campo.tipo;
      if (tipoOgg.aperto) return TIPO_QUALSIASI;
      const simile = suggerisciSimile(proprieta, [...tipoOgg.campi.keys()]);
      errori.push(
        erroreTipoGenerico(
          "TIP011",
          `La proprietà '${proprieta}' non esiste in questo oggetto di tipo '${formattaTipo(tipoOgg)}'.`,
          simile
            ? `Forse intendevi '.${simile}'?`
            : "Controlla le proprietà definite sull'oggetto.",
          intervallo,
          sorgente,
        ),
      );
      return TIPO_QUALSIASI;
    }

    errori.push(
      erroreTipoGenerico(
        "TIP010",
        `Non è possibile accedere alla proprietà '.${proprieta}' su un valore di tipo '${formattaTipo(tipoOgg)}'.`,
        "L'accesso con '.' funziona su oggetti, liste e testi.",
        intervallo,
        sorgente,
      ),
    );
    return TIPO_QUALSIASI;
  }

  controllaListaIstruzioni(programma.istruzioni, ambienteRadice);

  return {
    errori,
    ambienteFinale: ambienteRadice,
  };
}

function ottieniMetodiTesto(): Map<string, TipoCalvino> {
  return new Map<string, TipoCalvino>([
    ["lunghezza", TIPO_NUMERO],
    ["maiuscolo", tipoFunzione([], TIPO_TESTO)],
    ["minuscolo", tipoFunzione([], TIPO_TESTO)],
    [
      "sottotesto",
      tipoFunzione(
        [
          { nome: "inizio", tipo: TIPO_NUMERO },
          { nome: "fine", tipo: TIPO_NUMERO, opzionale: true },
        ],
        TIPO_TESTO,
      ),
    ],
    ["posizioneDi", tipoFunzione([{ nome: "cercato", tipo: TIPO_TESTO }], TIPO_NUMERO)],
    [
      "sostituisci",
      tipoFunzione(
        [
          { nome: "vecchio", tipo: TIPO_TESTO },
          { nome: "nuovo", tipo: TIPO_TESTO },
        ],
        TIPO_TESTO,
      ),
    ],
    ["inverti", tipoFunzione([], TIPO_TESTO)],
    ["dividi", tipoFunzione([{ nome: "separatore", tipo: TIPO_TESTO }], tipoLista(TIPO_TESTO))],
    ["contiene", tipoFunzione([{ nome: "sottotesto", tipo: TIPO_TESTO }], TIPO_BOOLEANO)],
    ["pulisci", tipoFunzione([], TIPO_TESTO)],
  ]);
}

function ottieniMetodiLista(tipoEl: TipoCalvino): Map<string, TipoCalvino> {
  return new Map<string, TipoCalvino>([
    ["lunghezza", TIPO_NUMERO],
    ["aggiungi", tipoFunzione([{ nome: "elemento", tipo: tipoEl }], TIPO_VUOTO)],
    ["rimuoviUltimo", tipoFunzione([], tipoEl)],
    [
      "mappa",
      tipoFunzione(
        [
          {
            nome: "fn",
            tipo: tipoFunzione(
              [
                { nome: "elemento", tipo: tipoEl },
                { nome: "indice", tipo: TIPO_NUMERO, opzionale: true },
              ],
              TIPO_QUALSIASI,
            ),
          },
        ],
        tipoLista(TIPO_QUALSIASI),
      ),
    ],
    [
      "filtra",
      tipoFunzione(
        [
          {
            nome: "fn",
            tipo: tipoFunzione(
              [
                { nome: "elemento", tipo: tipoEl },
                { nome: "indice", tipo: TIPO_NUMERO, opzionale: true },
              ],
              TIPO_BOOLEANO,
            ),
          },
        ],
        tipoLista(tipoEl),
      ),
    ],
    [
      "riduci",
      tipoFunzione(
        [
          {
            nome: "fn",
            tipo: tipoFunzione(
              [
                { nome: "accumulatore", tipo: TIPO_QUALSIASI },
                { nome: "elemento", tipo: tipoEl },
              ],
              TIPO_QUALSIASI,
            ),
          },
          { nome: "iniziale", tipo: TIPO_QUALSIASI },
        ],
        TIPO_QUALSIASI,
      ),
    ],
    [
      "perOgni",
      tipoFunzione(
        [
          {
            nome: "fn",
            tipo: tipoFunzione(
              [
                { nome: "elemento", tipo: tipoEl },
                { nome: "indice", tipo: TIPO_NUMERO, opzionale: true },
              ],
              TIPO_VUOTO,
            ),
          },
        ],
        TIPO_VUOTO,
      ),
    ],
    [
      "trova",
      tipoFunzione(
        [
          {
            nome: "fn",
            tipo: tipoFunzione([{ nome: "elemento", tipo: tipoEl }], TIPO_BOOLEANO),
          },
        ],
        tipoUnione([tipoEl, TIPO_NULLO]),
      ),
    ],
    ["contiene", tipoFunzione([{ nome: "elemento", tipo: tipoEl }], TIPO_BOOLEANO)],
    ["inverti", tipoFunzione([], tipoLista(tipoEl))],
    [
      "ordina",
      tipoFunzione(
        [
          {
            nome: "confronto",
            tipo: tipoFunzione(
              [
                { nome: "a", tipo: tipoEl },
                { nome: "b", tipo: tipoEl },
              ],
              TIPO_NUMERO,
            ),
            opzionale: true,
          },
        ],
        tipoLista(tipoEl),
      ),
    ],
    [
      "unisci",
      tipoFunzione([{ nome: "separatore", tipo: TIPO_TESTO, opzionale: true }], TIPO_TESTO),
    ],
    [
      "fetta",
      tipoFunzione(
        [
          { nome: "inizio", tipo: TIPO_NUMERO },
          { nome: "fine", tipo: TIPO_NUMERO, opzionale: true },
        ],
        tipoLista(tipoEl),
      ),
    ],
  ]);
}
