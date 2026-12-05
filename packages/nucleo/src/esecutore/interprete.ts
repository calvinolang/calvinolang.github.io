import {
  erroreCicloInfinito,
  erroreDivisionePerZero,
  erroreEsecuzione,
  erroreIdentificatoreNonDichiarato,
  erroreIndiceFuoriLimiti,
  erroreProprietaInesistente,
  erroreRiassegnazioneCostante,
  erroreRicorsioneInfinita,
  erroreSommaTestoENumero,
  erroreVariabileNonInizializzata,
} from "../diagnostica/catalogo.js";
import { suggerisciSimile } from "../diagnostica/suggerimenti.js";
import {
  MAX_PASSI_ESECUZIONE_PREDEFINITO,
  MAX_PROFONDITA_RICORSIONE_PREDEFINITA,
  type Diagnostica,
  type IntervalloSorgente,
  type OpzioniEsecuzione,
} from "../diagnostica/tipi.js";
import type {
  Blocco,
  NodoEspressione,
  NodoIstruzione,
  Programma,
} from "../sintassi/ast.js";
import { AmbienteValori } from "./ambiente.js";
import {
  creaAmbienteValoriBase,
  ottieniProprietaLista,
  ottieniProprietaTesto,
} from "./libreriaStandard.js";
import { creaStatoMondoAgenti } from "../agenti/mondo.js";
import { creaStatoTelaNucleo } from "../grafica/tipiGrafica.js";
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
} from "./valori.js";

class SegnaleRitorna {
  constructor(readonly valore: ValoreCalvino) {}
}

class SegnaleInterrompi {}
class SegnaleContinua {}

class SegnaleLancia {
  constructor(
    readonly valore: ValoreCalvino,
    readonly intervallo: IntervalloSorgente,
  ) {}
}

class ErroreRuntimeCalvino {
  constructor(
    readonly diagnostica: Diagnostica,
    readonly intercettabile = true,
  ) {}
}

export interface RisultatoInterprete {
  readonly successo: boolean;
  readonly haValore: boolean;
  readonly valore?: ValoreCalvino;
  readonly stampe: readonly string[];
  readonly errori: readonly Diagnostica[];
  readonly ambienteFinale: AmbienteValori;
}

export interface RisultatoCallback {
  readonly successo: boolean;
  readonly haValore: boolean;
  readonly valore?: ValoreCalvino;
  readonly stampe: readonly string[];
  readonly errori: readonly Diagnostica[];
}

function creaMotoreInterprete(sorgente: string, opzioni: OpzioniEsecuzione) {
  const stampe: string[] = [];

  const maxProfondita =
    opzioni.maxProfonditaRicorsione ?? MAX_PROFONDITA_RICORSIONE_PREDEFINITA;
  const maxPassi = opzioni.maxPassiEsecuzione ?? MAX_PASSI_ESECUZIONE_PREDEFINITO;

  let profondita = 0;
  let passi = 0;

  function registraPasso(intervallo: IntervalloSorgente): void {
    passi++;
    if (passi > maxPassi) {
      throw new ErroreRuntimeCalvino(
        erroreCicloInfinito(maxPassi, intervallo, sorgente),
        false,
      );
    }
  }

  function stampaRiga(riga: string): void {
    stampe.push(riga);
    opzioni.suStampa?.(riga);
  }

  function lanciaDiagnostica(
    codice: string,
    messaggio: string,
    suggerimento: string,
    intervallo: IntervalloSorgente,
  ): never {
    throw new ErroreRuntimeCalvino(
      erroreEsecuzione(codice, messaggio, suggerimento, intervallo, sorgente),
      true,
    );
  }

  function valutaListaIstruzioni(
    istruzioni: readonly NodoIstruzione[],
    amb: AmbienteValori,
  ): { haValore: boolean; valore?: ValoreCalvino } {
    // Hoisting delle funzioni nominate nel blocco corrente
    for (const istr of istruzioni) {
      if (istr.tipoNodo === "DichiarazioneFunzione") {
        const fn: ValoreFunzioneUtente = {
          genere: "funzioneUtente",
          nome: istr.nome,
          parametri: istr.parametri,
          corpo: istr.corpo,
          chiusura: amb,
        };
        amb.definisci(istr.nome, fn, false, true);
      }
    }

    let ultimoHaValore = false;
    let ultimoValore: ValoreCalvino | undefined;

    for (const istr of istruzioni) {
      const esito = valutaIstruzione(istr, amb);
      ultimoHaValore = esito.haValore;
      ultimoValore = esito.valore;
    }

    return { haValore: ultimoHaValore, valore: ultimoValore };
  }

  function valutaBlocco(blocco: Blocco, ambGenitore: AmbienteValori): void {
    const ambLocale = new AmbienteValori(ambGenitore);
    valutaListaIstruzioni(blocco.istruzioni, ambLocale);
  }

  function valutaIstruzione(
    istr: NodoIstruzione,
    amb: AmbienteValori,
  ): { haValore: boolean; valore?: ValoreCalvino } {
    registraPasso(istr.intervallo);

    switch (istr.tipoNodo) {
      case "DichiarazioneTipo":
      case "DichiarazioneFunzione":
        return { haValore: false };

      case "DichiarazioneVariabile": {
        if (istr.inizializzatore) {
          const val = valutaEspressione(istr.inizializzatore, amb);
          amb.definisci(istr.nome, val, istr.mutabile, true);
        } else {
          amb.definisci(istr.nome, undefined, istr.mutabile, false);
        }
        return { haValore: false };
      }

      case "Blocco":
        valutaBlocco(istr, amb);
        return { haValore: false };

      case "IstruzioneEspressione": {
        const val = valutaEspressione(istr.espressione, amb);
        if (val.genere === "vuoto") {
          return { haValore: false };
        }
        return { haValore: true, valore: val };
      }

      case "IstruzioneSe": {
        const cond = valutaCondizione(istr.condizione, amb);
        if (cond) {
          valutaBlocco(istr.ramoVero, amb);
        } else if (istr.ramoFalso) {
          if (istr.ramoFalso.tipoNodo === "Blocco") {
            valutaBlocco(istr.ramoFalso, amb);
          } else {
            valutaIstruzione(istr.ramoFalso, amb);
          }
        }
        return { haValore: false };
      }

      case "IstruzioneScegli": {
        const disc = valutaEspressione(istr.discriminante, amb);
        let abbinato = false;
        try {
          for (const caso of istr.casi) {
            if (!abbinato) {
              const valCaso = valutaEspressione(caso.valore, amb);
              if (uguaglianzaStretta(disc, valCaso)) {
                abbinato = true;
              }
            }
            if (abbinato) {
              const ambCaso = new AmbienteValori(amb);
              valutaListaIstruzioni(caso.istruzioni, ambCaso);
            }
          }
          if (istr.predefinito) {
            const ambPred = new AmbienteValori(amb);
            valutaListaIstruzioni(istr.predefinito, ambPred);
          }
        } catch (segnale) {
          if (!(segnale instanceof SegnaleInterrompi)) {
            throw segnale;
          }
        }
        return { haValore: false };
      }

      case "IstruzioneMentre": {
        while (valutaCondizione(istr.condizione, amb)) {
          registraPasso(istr.intervallo);
          try {
            valutaBlocco(istr.corpo, amb);
          } catch (segnale) {
            if (segnale instanceof SegnaleInterrompi) break;
            if (segnale instanceof SegnaleContinua) continue;
            throw segnale;
          }
        }
        return { haValore: false };
      }

      case "IstruzionePerClassico": {
        const ambPer = new AmbienteValori(amb);
        if (istr.inizializzazione) {
          if (istr.inizializzazione.tipoNodo === "DichiarazioneVariabile") {
            valutaIstruzione(istr.inizializzazione, ambPer);
          } else {
            valutaEspressione(istr.inizializzazione, ambPer);
          }
        }
        while (!istr.condizione || valutaCondizione(istr.condizione, ambPer)) {
          registraPasso(istr.intervallo);
          try {
            valutaBlocco(istr.corpo, ambPer);
          } catch (segnale) {
            if (segnale instanceof SegnaleInterrompi) break;
            if (!(segnale instanceof SegnaleContinua)) throw segnale;
          }
          if (istr.aggiornamento) {
            valutaEspressione(istr.aggiornamento, ambPer);
          }
        }
        return { haValore: false };
      }

      case "IstruzionePerIterazione": {
        const coll = valutaEspressione(istr.collezione, amb);
        const elementi: ValoreCalvino[] = [];

        if (istr.modalita === "di") {
          if (coll.genere === "lista") {
            elementi.push(...coll.elementi);
          } else if (coll.genere === "testo") {
            for (const ch of coll.valore) {
              elementi.push(valoreTesto(ch));
            }
          } else {
            lanciaDiagnostica(
              "ESE006",
              `Non posso iterare con 'di' su un valore di tipo '${tipoDiValore(coll)}'.`,
              "Usa una lista o un testo con 'per (costante x di ...)'",
              istr.collezione.intervallo,
            );
          }
        } else {
          if (coll.genere !== "oggetto") {
            lanciaDiagnostica(
              "ESE006",
              `Non posso iterare le chiavi con 'in' su un valore di tipo '${tipoDiValore(coll)}'.`,
              "Usa un oggetto semplice con 'per (costante k in ...)'",
              istr.collezione.intervallo,
            );
          }
          for (const k of coll.proprieta.keys()) {
            elementi.push(valoreTesto(k));
          }
        }

        for (const el of elementi) {
          registraPasso(istr.intervallo);
          const ambIter = new AmbienteValori(amb);
          ambIter.definisci(istr.nomeVariabile, el, istr.mutabile, true);
          try {
            valutaBlocco(istr.corpo, ambIter);
          } catch (segnale) {
            if (segnale instanceof SegnaleInterrompi) break;
            if (segnale instanceof SegnaleContinua) continue;
            throw segnale;
          }
        }
        return { haValore: false };
      }

      case "IstruzioneRitorna": {
        const val = istr.valore ? valutaEspressione(istr.valore, amb) : VALORE_VUOTO;
        throw new SegnaleRitorna(val);
      }

      case "IstruzioneInterrompi":
        throw new SegnaleInterrompi();

      case "IstruzioneContinua":
        throw new SegnaleContinua();

      case "IstruzioneLancia": {
        const val = valutaEspressione(istr.espressione, amb);
        throw new SegnaleLancia(val, istr.intervallo);
      }

      case "IstruzioneProva": {
        try {
          valutaBlocco(istr.bloccoProva, amb);
        } catch (segnale) {
          if (!istr.bloccoCattura) {
            throw segnale;
          }
          if (segnale instanceof SegnaleLancia) {
            const ambCat = new AmbienteValori(amb);
            if (istr.nomeErrore) {
              ambCat.definisci(istr.nomeErrore, segnale.valore, false, true);
            }
            valutaListaIstruzioni(istr.bloccoCattura.istruzioni, ambCat);
          } else if (segnale instanceof ErroreRuntimeCalvino && segnale.intercettabile) {
            const ambCat = new AmbienteValori(amb);
            if (istr.nomeErrore) {
              const d = segnale.diagnostica;
              const oggErrore = valoreOggetto(
                new Map<string, ValoreCalvino>([
                  ["messaggio", valoreTesto(d.messaggio)],
                  ["codice", valoreTesto(d.codice)],
                  ["riga", valoreNumero(d.riga)],
                  ["colonna", valoreNumero(d.colonna)],
                ]),
              );
              ambCat.definisci(istr.nomeErrore, oggErrore, false, true);
            }
            valutaListaIstruzioni(istr.bloccoCattura.istruzioni, ambCat);
          } else {
            throw segnale;
          }
        } finally {
          if (istr.bloccoInfine) {
            valutaBlocco(istr.bloccoInfine, amb);
          }
        }
        return { haValore: false };
      }
    }
  }

  function valutaCondizione(expr: NodoEspressione, amb: AmbienteValori): boolean {
    const val = valutaEspressione(expr, amb);
    if (val.genere !== "booleano") {
      lanciaDiagnostica(
        "ESE006",
        `La condizione deve essere di tipo 'booleano' ('vero' o 'falso'), ma ha prodotto '${tipoDiValore(val)}'.`,
        "Usa un confronto (es. x > 0) o un valore booleano esplicito.",
        expr.intervallo,
      );
    }
    return val.valore;
  }

  function invocaFunzione(
    fn: ValoreFunzioneUtente | ValoreFunzioneNativa,
    argomenti: readonly ValoreCalvino[],
    intervallo: IntervalloSorgente,
  ): ValoreCalvino {
    registraPasso(intervallo);

    if (fn.genere === "funzioneNativa") {
      const ctx: ContestoChiamataNativa = {
        intervallo,
        stampaRiga,
        invocaFunzione,
        lanciaErrore: (codice, messaggio, suggerimento, intv) =>
          lanciaDiagnostica(codice, messaggio, suggerimento, intv ?? intervallo),
      };
      return fn.chiama(argomenti, ctx);
    }

    if (profondita >= maxProfondita) {
      throw new ErroreRuntimeCalvino(
        erroreRicorsioneInfinita(maxProfondita, intervallo, sorgente),
        false,
      );
    }

    profondita++;
    try {
      const ambChiamata = new AmbienteValori(fn.chiusura);
      for (let i = 0; i < fn.parametri.length; i++) {
        const param = fn.parametri[i];
        const argVal = i < argomenti.length ? argomenti[i] : VALORE_NULLO;
        ambChiamata.definisci(param.nome, argVal, true, true);
      }

      if (fn.corpo.tipoNodo === "Blocco") {
        try {
          valutaListaIstruzioni(fn.corpo.istruzioni, ambChiamata);
          return VALORE_VUOTO;
        } catch (segnale) {
          if (segnale instanceof SegnaleRitorna) {
            return segnale.valore;
          }
          throw segnale;
        }
      } else {
        return valutaEspressione(fn.corpo, ambChiamata);
      }
    } finally {
      profondita--;
    }
  }

  function valutaIndice(
    valIdx: ValoreCalvino,
    lunghezza: number,
    tipoContenitore: "lista" | "testo",
    intervallo: IntervalloSorgente,
  ): number {
    if (valIdx.genere !== "numero" || !Number.isInteger(valIdx.valore)) {
      lanciaDiagnostica(
        "ESE002",
        `L'indice deve essere un numero intero, ma ho ricevuto ${formattaValore(valIdx, "console")}.`,
        lunghezza === 0
          ? "La collezione è vuota."
          : `Usa un numero intero da 0 a ${lunghezza - 1}.`,
        intervallo,
      );
    }
    const idx = valIdx.valore;
    if (idx < 0 || idx >= lunghezza) {
      throw new ErroreRuntimeCalvino(
        erroreIndiceFuoriLimiti(idx, lunghezza, tipoContenitore, intervallo, sorgente),
        true,
      );
    }
    return idx;
  }

  function applicaOperatoreBinario(
    op: "+" | "-" | "*" | "/" | "%" | "**",
    sin: ValoreCalvino,
    des: ValoreCalvino,
    intervallo: IntervalloSorgente,
  ): ValoreCalvino {
    if (op === "+") {
      if (sin.genere === "numero" && des.genere === "numero") {
        const res = sin.valore + des.valore;
        if (!eNumeroFinito(res)) {
          lanciaDiagnostica(
            "ESE009",
            "La somma ha superato il limite numerico rappresentabile.",
            "Usa numeri più piccoli.",
            intervallo,
          );
        }
        return valoreNumero(res);
      }
      if (sin.genere === "testo" && des.genere === "testo") {
        return valoreTesto(sin.valore + des.valore);
      }
      throw new ErroreRuntimeCalvino(
        erroreSommaTestoENumero(tipoDiValore(sin), tipoDiValore(des), intervallo, sorgente),
        true,
      );
    }

    if (sin.genere !== "numero" || des.genere !== "numero") {
      lanciaDiagnostica(
        "ESE006",
        `L'operatore '${op}' richiede due numeri, ma ha ricevuto '${tipoDiValore(sin)}' e '${tipoDiValore(des)}'.`,
        "Converti eventuali testi con 'inNumero(...)' prima del calcolo.",
        intervallo,
      );
    }

    if ((op === "/" || op === "%") && des.valore === 0) {
      throw new ErroreRuntimeCalvino(
        erroreDivisionePerZero(op, intervallo, sorgente),
        true,
      );
    }

    let res: number;
    switch (op) {
      case "-":
        res = sin.valore - des.valore;
        break;
      case "*":
        res = sin.valore * des.valore;
        break;
      case "/":
        res = sin.valore / des.valore;
        break;
      case "%":
        res = sin.valore % des.valore;
        break;
      case "**":
        res = sin.valore ** des.valore;
        break;
    }

    if (!eNumeroFinito(res)) {
      lanciaDiagnostica(
        "ESE009",
        `L'operazione '${op}' ha prodotto un risultato matematico non valido o infinito.`,
        "Controlla gli operandi per evitare radici negative o numeri troppo grandi.",
        intervallo,
      );
    }
    return valoreNumero(res);
  }

  function valutaEspressione(expr: NodoEspressione, amb: AmbienteValori): ValoreCalvino {
    switch (expr.tipoNodo) {
      case "Letterale":
        switch (expr.tipoLetterale) {
          case "numero":
            return valoreNumero(expr.valore as number);
          case "testo":
            return valoreTesto(expr.valore as string);
          case "booleano":
            return valoreBooleano(expr.valore as boolean);
          case "nullo":
            return VALORE_NULLO;
        }

      case "TestoInterpolato": {
        let risultato = "";
        for (const parte of expr.parti) {
          if (typeof parte === "string") {
            risultato += parte;
          } else {
            const val = valutaEspressione(parte, amb);
            risultato += formattaValore(val, "stampa");
          }
        }
        return valoreTesto(risultato);
      }

      case "Identificatore": {
        const voce = amb.cercaVoce(expr.nome);
        if (!voce) {
          const simile = suggerisciSimile(expr.nome, amb.tuttiINomi());
          throw new ErroreRuntimeCalvino(
            erroreIdentificatoreNonDichiarato(expr.nome, simile, expr.intervallo, sorgente),
            true,
          );
        }
        if (!voce.inizializzata || voce.valore === undefined) {
          throw new ErroreRuntimeCalvino(
            erroreVariabileNonInizializzata(expr.nome, expr.intervallo, sorgente),
            true,
          );
        }
        return voce.valore;
      }

      case "ListaLetterale":
        return valoreLista(expr.elementi.map((el) => valutaEspressione(el, amb)));

      case "OggettoLetterale": {
        const mappa = new Map<string, ValoreCalvino>();
        for (const prop of expr.proprieta) {
          mappa.set(prop.chiave, valutaEspressione(prop.valore, amb));
        }
        return valoreOggetto(mappa);
      }

      case "FunzioneEspressione":
        return {
          genere: "funzioneUtente",
          parametri: expr.parametri,
          corpo: expr.corpo,
          chiusura: amb,
        };

      case "EspressioneUnaria": {
        const opVal = valutaEspressione(expr.operando, amb);
        if (expr.operatore === "tipoDi") {
          return valoreTesto(tipoDiValore(opVal));
        }
        if (expr.operatore === "non") {
          if (opVal.genere !== "booleano") {
            lanciaDiagnostica(
              "ESE006",
              `L'operatore 'non' richiede un booleano, ma ha ricevuto '${tipoDiValore(opVal)}'.`,
              "Applica 'non' a un'espressione booleana (es. non attivo).",
              expr.intervallo,
            );
          }
          return valoreBooleano(!opVal.valore);
        }
        if (opVal.genere !== "numero") {
          lanciaDiagnostica(
            "ESE006",
            `L'operatore '${expr.operatore}' richiede un numero, ma ha ricevuto '${tipoDiValore(opVal)}'.`,
            "Usa il segno solo su numeri.",
            expr.intervallo,
          );
        }
        return valoreNumero(expr.operatore === "-" ? -opVal.valore : +opVal.valore);
      }

      case "EspressioneBinaria": {
        // Valutazione a cortocircuito per `e` e `o`
        if (expr.operatore === "e") {
          const sin = valutaCondizione(expr.sinistra, amb);
          if (!sin) return valoreBooleano(false);
          return valoreBooleano(valutaCondizione(expr.destra, amb));
        }
        if (expr.operatore === "o") {
          const sin = valutaCondizione(expr.sinistra, amb);
          if (sin) return valoreBooleano(true);
          return valoreBooleano(valutaCondizione(expr.destra, amb));
        }

        const sin = valutaEspressione(expr.sinistra, amb);
        const des = valutaEspressione(expr.destra, amb);

        if (expr.operatore === "==") {
          return valoreBooleano(uguaglianzaStretta(sin, des));
        }
        if (expr.operatore === "!=") {
          return valoreBooleano(!uguaglianzaStretta(sin, des));
        }

        if (
          expr.operatore === "<" ||
          expr.operatore === "<=" ||
          expr.operatore === ">" ||
          expr.operatore === ">="
        ) {
          if (sin.genere === "numero" && des.genere === "numero") {
            switch (expr.operatore) {
              case "<":
                return valoreBooleano(sin.valore < des.valore);
              case "<=":
                return valoreBooleano(sin.valore <= des.valore);
              case ">":
                return valoreBooleano(sin.valore > des.valore);
              case ">=":
                return valoreBooleano(sin.valore >= des.valore);
            }
          }
          if (sin.genere === "testo" && des.genere === "testo") {
            switch (expr.operatore) {
              case "<":
                return valoreBooleano(sin.valore < des.valore);
              case "<=":
                return valoreBooleano(sin.valore <= des.valore);
              case ">":
                return valoreBooleano(sin.valore > des.valore);
              case ">=":
                return valoreBooleano(sin.valore >= des.valore);
            }
          }
          lanciaDiagnostica(
            "ESE006",
            `Non posso confrontare '${tipoDiValore(sin)}' e '${tipoDiValore(des)}' con '${expr.operatore}'.`,
            "Confronta due numeri oppure due testi.",
            expr.intervallo,
          );
        }

        return applicaOperatoreBinario(expr.operatore, sin, des, expr.intervallo);
      }

      case "EspressioneTernaria":
        return valutaCondizione(expr.condizione, amb)
          ? valutaEspressione(expr.seVero, amb)
          : valutaEspressione(expr.seFalso, amb);

      case "Assegnazione": {
        const valDestra = valutaEspressione(expr.valore, amb);
        const opBinario =
          expr.operatore === "="
            ? undefined
            : (expr.operatore[0] as "+" | "-" | "*" | "/");

        if (expr.bersaglio.tipoNodo === "Identificatore") {
          const nome = expr.bersaglio.nome;
          const voce = amb.cercaVoce(nome);
          if (!voce) {
            const simile = suggerisciSimile(nome, amb.tuttiINomi());
            throw new ErroreRuntimeCalvino(
              erroreIdentificatoreNonDichiarato(nome, simile, expr.bersaglio.intervallo, sorgente),
              true,
            );
          }
          if (!voce.mutabile) {
            throw new ErroreRuntimeCalvino(
              erroreRiassegnazioneCostante(nome, expr.bersaglio.intervallo, sorgente),
              true,
            );
          }
          const nuovoVal = opBinario
            ? applicaOperatoreBinario(
                opBinario,
                voce.valore ?? VALORE_NULLO,
                valDestra,
                expr.intervallo,
              )
            : valDestra;
          amb.assegna(nome, nuovoVal);
          return nuovoVal;
        }

        if (expr.bersaglio.tipoNodo === "AccessoIndice") {
          const ogg = valutaEspressione(expr.bersaglio.oggetto, amb);
          const idxVal = valutaEspressione(expr.bersaglio.indice, amb);
          if (ogg.genere !== "lista") {
            lanciaDiagnostica(
              "ESE006",
              `Non posso modificare un elemento per indice su un valore di tipo '${tipoDiValore(ogg)}'.`,
              "Solo le liste possono essere modificate tramite indice 'lista[i] = ...'.",
              expr.bersaglio.intervallo,
            );
          }
          const idx = valutaIndice(idxVal, ogg.elementi.length, "lista", expr.bersaglio.indice.intervallo);
          const nuovoVal = opBinario
            ? applicaOperatoreBinario(opBinario, ogg.elementi[idx], valDestra, expr.intervallo)
            : valDestra;
          ogg.elementi[idx] = nuovoVal;
          return nuovoVal;
        }

        // AccessoProprieta
        const ogg = valutaEspressione(expr.bersaglio.oggetto, amb);
        if (ogg.genere !== "oggetto") {
          lanciaDiagnostica(
            "ESE006",
            `Non posso assegnare la proprietà '.${expr.bersaglio.proprieta}' su un valore di tipo '${tipoDiValore(ogg)}'.`,
            "Puoi modificare proprietà solo sugli oggetti semplici.",
            expr.bersaglio.intervallo,
          );
        }
        if (opBinario && !ogg.proprieta.has(expr.bersaglio.proprieta)) {
          const simile = suggerisciSimile(expr.bersaglio.proprieta, [...ogg.proprieta.keys()]);
          throw new ErroreRuntimeCalvino(
            erroreProprietaInesistente(
              expr.bersaglio.proprieta,
              simile,
              expr.bersaglio.intervallo,
              sorgente,
            ),
            true,
          );
        }
        const attuale = ogg.proprieta.get(expr.bersaglio.proprieta);
        const nuovoVal = opBinario
          ? applicaOperatoreBinario(
              opBinario,
              attuale!,
              valDestra,
              expr.intervallo,
            )
          : valDestra;
        ogg.proprieta.set(expr.bersaglio.proprieta, nuovoVal);
        return nuovoVal;
      }

      case "AccessoProprieta": {
        const ogg = valutaEspressione(expr.oggetto, amb);
        const lanciaProp: ContestoChiamataNativa["lanciaErrore"] = (
          codice,
          messaggio,
          suggerimento,
          intv,
        ) => lanciaDiagnostica(codice, messaggio, suggerimento, intv ?? expr.intervallo);

        if (ogg.genere === "testo") {
          return ottieniProprietaTesto(ogg, expr.proprieta, lanciaProp);
        }
        if (ogg.genere === "lista") {
          return ottieniProprietaLista(ogg, expr.proprieta, lanciaProp);
        }
        if (ogg.genere === "oggetto") {
          if (ogg.proprieta.has(expr.proprieta)) {
            return ogg.proprieta.get(expr.proprieta)!;
          }
          const simile = suggerisciSimile(expr.proprieta, [...ogg.proprieta.keys()]);
          throw new ErroreRuntimeCalvino(
            erroreProprietaInesistente(expr.proprieta, simile, expr.intervallo, sorgente),
            true,
          );
        }
        lanciaDiagnostica(
          "ESE003",
          `Non posso leggere la proprietà '.${expr.proprieta}' da un valore di tipo '${tipoDiValore(ogg)}'.`,
          "Verifica che il valore sia un oggetto, una lista o un testo.",
          expr.intervallo,
        );
      }

      case "AccessoIndice": {
        const ogg = valutaEspressione(expr.oggetto, amb);
        const idxVal = valutaEspressione(expr.indice, amb);
        if (ogg.genere === "lista") {
          const idx = valutaIndice(idxVal, ogg.elementi.length, "lista", expr.indice.intervallo);
          return ogg.elementi[idx];
        }
        if (ogg.genere === "testo") {
          const idx = valutaIndice(idxVal, ogg.valore.length, "testo", expr.indice.intervallo);
          return valoreTesto(ogg.valore[idx]);
        }
        lanciaDiagnostica(
          "ESE006",
          `Non posso accedere con '[...]' a un valore di tipo '${tipoDiValore(ogg)}'.`,
          "Usa l'accesso per indice solo su liste e testi.",
          expr.intervallo,
        );
      }

      case "Chiamata": {
        const chiamato = valutaEspressione(expr.chiamato, amb);
        if (chiamato.genere !== "funzioneUtente" && chiamato.genere !== "funzioneNativa") {
          lanciaDiagnostica(
            "ESE006",
            `Non posso chiamare un valore di tipo '${tipoDiValore(chiamato)}' come funzione.`,
            "Verifica di chiamare una funzione valida.",
            expr.chiamato.intervallo,
          );
        }
        const argomenti = expr.argomenti.map((a) => valutaEspressione(a, amb));
        return invocaFunzione(chiamato, argomenti, expr.intervallo);
      }
    }
  }

  function gestisciEccezione(
    err: unknown,
    intervalloFallback: IntervalloSorgente,
  ): Diagnostica {
    if (err instanceof ErroreRuntimeCalvino) {
      return err.diagnostica;
    }
    if (err instanceof SegnaleLancia) {
      return erroreEsecuzione(
        "ESE012",
        `Errore lanciato dal programma: ${formattaValore(err.valore, "stampa")}`,
        "Gestisci questo errore con un blocco 'prova { ... } cattura (errore) { ... }'.",
        err.intervallo,
        sorgente,
      );
    }
    return erroreEsecuzione(
      "ESE999",
      "Si è verificato un errore inatteso durante l'esecuzione del programma.",
      "Controlla le istruzioni del programma e riprova.",
      intervalloFallback,
      sorgente,
    );
  }

  return {
    stampe,
    valutaListaIstruzioni,
    invocaFunzione,
    gestisciEccezione,
  };
}

export function eseguiAST(
  programma: Programma,
  sorgente: string,
  opzioni: OpzioniEsecuzione = {},
  ambienteIniziale?: AmbienteValori,
  mutaAmbienteIniziale = false,
): RisultatoInterprete {
  const ambienteRadice = ambienteIniziale
    ? mutaAmbienteIniziale
      ? ambienteIniziale
      : ambienteIniziale.clona()
    : (() => {
        const statoGrafico = creaStatoTelaNucleo(opzioni.driverGrafico ?? null);
        statoGrafico.sorgenteCorrente = sorgente;
        const statoAgenti = creaStatoMondoAgenti(opzioni.driverAgenti ?? null);
        statoAgenti.sorgenteCorrente = sorgente;
        return creaAmbienteValoriBase(statoGrafico, statoAgenti);
      })();

  const motore = creaMotoreInterprete(sorgente, opzioni);

  try {
    const esito = motore.valutaListaIstruzioni(programma.istruzioni, ambienteRadice);
    return {
      successo: true,
      haValore: esito.haValore,
      valore: esito.valore,
      stampe: motore.stampe,
      errori: [],
      ambienteFinale: ambienteRadice,
    };
  } catch (err) {
    return {
      successo: false,
      haValore: false,
      stampe: motore.stampe,
      errori: [motore.gestisciEccezione(err, programma.intervallo)],
      ambienteFinale: ambienteRadice,
    };
  }
}

export function eseguiCallbackUtente(
  fn: ValoreFunzioneUtente | ValoreFunzioneNativa,
  argomenti: readonly ValoreCalvino[],
  sorgente: string,
  intervallo: IntervalloSorgente,
  opzioni: OpzioniEsecuzione = {},
): RisultatoCallback {
  const motore = creaMotoreInterprete(sorgente, opzioni);
  try {
    const valore = motore.invocaFunzione(fn, argomenti, intervallo);
    if (valore.genere === "vuoto") {
      return {
        successo: true,
        haValore: false,
        stampe: motore.stampe,
        errori: [],
      };
    }
    return {
      successo: true,
      haValore: true,
      valore,
      stampe: motore.stampe,
      errori: [],
    };
  } catch (err) {
    return {
      successo: false,
      haValore: false,
      stampe: motore.stampe,
      errori: [motore.gestisciEccezione(err, intervallo)],
    };
  }
}
