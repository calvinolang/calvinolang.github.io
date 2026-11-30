import { formattaDiagnosticaTesto } from "./diagnostica/formattatore.js";
import { suggerisciSimile } from "./diagnostica/suggerimenti.js";
import type {
  CategoriaErrore,
  Diagnostica,
  IntervalloSorgente,
  OpzioniEsecuzione,
  Posizione,
  RisultatoEsecuzione,
  RisultatoVerifica,
} from "./diagnostica/tipi.js";
import { eseguiAST } from "./esecutore/interprete.js";
import { formattaValore, type ValoreCalvino } from "./esecutore/valori.js";
import { eInputIncompleto } from "./lessico/completezza.js";
import { analizzaLessico } from "./lessico/lexer.js";
import { creaSessione, type SessioneCalvino } from "./sessione/sessione.js";
import { analizzaSintassi } from "./sintassi/parser.js";
import { controllaProgramma } from "./tipi/controllore.js";
import { VERSIONE_CALVINO } from "./versione.js";

export {
  VERSIONE_CALVINO,
  creaSessione,
  eInputIncompleto,
  formattaDiagnosticaTesto,
  formattaValore,
  suggerisciSimile,
};

export type {
  CategoriaErrore,
  Diagnostica,
  IntervalloSorgente,
  OpzioniEsecuzione,
  Posizione,
  RisultatoEsecuzione,
  RisultatoVerifica,
  SessioneCalvino,
  ValoreCalvino,
};

export function verifica(
  sorgente: string,
  origine = "programma.calvino",
): RisultatoVerifica {
  const lessico = analizzaLessico(sorgente, origine);
  if (lessico.errori.length > 0) {
    return { valido: false, errori: lessico.errori };
  }

  const sintassi = analizzaSintassi(lessico.token, sorgente, origine);
  if (sintassi.errori.length > 0) {
    return { valido: false, errori: sintassi.errori };
  }

  const controllo = controllaProgramma(sintassi.programma, sorgente);
  return {
    valido: controllo.errori.length === 0,
    errori: controllo.errori,
  };
}

export function esegui(
  sorgente: string,
  opzioni: OpzioniEsecuzione = {},
): RisultatoEsecuzione {
  const origine = opzioni.origine ?? "programma.calvino";

  const lessico = analizzaLessico(sorgente, origine);
  if (lessico.errori.length > 0) {
    return {
      successo: false,
      haValore: false,
      stampe: [],
      errori: lessico.errori,
    };
  }

  const sintassi = analizzaSintassi(lessico.token, sorgente, origine);
  if (sintassi.errori.length > 0) {
    return {
      successo: false,
      haValore: false,
      stampe: [],
      errori: sintassi.errori,
    };
  }

  const controllo = controllaProgramma(sintassi.programma, sorgente);
  if (controllo.errori.length > 0) {
    return {
      successo: false,
      haValore: false,
      stampe: [],
      errori: controllo.errori,
    };
  }

  const esecuzione = eseguiAST(sintassi.programma, sorgente, { ...opzioni, origine });
  return {
    successo: esecuzione.successo,
    haValore: esecuzione.haValore,
    valore: esecuzione.valore,
    stampe: esecuzione.stampe,
    errori: esecuzione.errori,
  };
}
