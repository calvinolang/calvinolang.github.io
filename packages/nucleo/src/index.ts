import { creaDriverAgentiRegistratore } from "./agenti/registratore.js";
import type {
  DriverAgenti,
  DriverAgentiRegistratore,
  FormaAgente,
  IstantaneaAgente,
  IstantaneaCella,
  IstantaneaMondoAgenti,
  IstantaneaStatoAgenti,
  TracciaPenna,
} from "./agenti/tipiAgenti.js";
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
import {
  CATALOGO_ESEMPI,
  CATEGORIE_ESEMPI,
  elencaEsempi,
  formattaCatalogoEsempiTesto,
  formattaSchedaEsempioTesto,
  normalizzaChiaveCatalogo,
  suggerisciCategoriaEsempi,
  suggerisciEsempio,
  trovaCategoriaEsempi,
  trovaEsempio,
} from "./esempi/catalogo.js";
import type {
  CategoriaEsempio,
  EsempioDidattico,
  IdCategoriaEsempio,
  LivelloEsempio,
  ModalitaEsempio,
  RiferimentoCosmicomiche,
} from "./esempi/tipiCatalogo.js";
import { eseguiAST } from "./esecutore/interprete.js";
import { formattaValore, type ValoreCalvino } from "./esecutore/valori.js";
import { COLORI_ITALIANI } from "./grafica/colori.js";
import { creaDriverGraficoRegistratore } from "./grafica/registratore.js";
import type {
  AllineamentoOrizzontale,
  AllineamentoVerticale,
  ColoreCalvino,
  ComandoGrafico,
  DriverGrafico,
  DriverGraficoRegistratore,
  EventoGrafico,
  IstantaneaStatoGrafico,
  StatoInterazioneGrafica,
  TipoEventoGrafico,
  UnitaAngoli,
} from "./grafica/tipiGrafica.js";
import { eInputIncompleto } from "./lessico/completezza.js";
import { analizzaLessico } from "./lessico/lexer.js";
import { creaSessione, type SessioneCalvino } from "./sessione/sessione.js";
import { analizzaSintassi } from "./sintassi/parser.js";
import { controllaProgramma } from "./tipi/controllore.js";
import { VERSIONE_CALVINO } from "./versione.js";

export {
  CATALOGO_ESEMPI,
  CATEGORIE_ESEMPI,
  COLORI_ITALIANI,
  VERSIONE_CALVINO,
  creaDriverAgentiRegistratore,
  creaDriverGraficoRegistratore,
  creaSessione,
  eInputIncompleto,
  elencaEsempi,
  formattaCatalogoEsempiTesto,
  formattaDiagnosticaTesto,
  formattaSchedaEsempioTesto,
  formattaValore,
  normalizzaChiaveCatalogo,
  suggerisciCategoriaEsempi,
  suggerisciEsempio,
  suggerisciSimile,
  trovaCategoriaEsempi,
  trovaEsempio,
};

export type {
  AllineamentoOrizzontale,
  AllineamentoVerticale,
  CategoriaErrore,
  CategoriaEsempio,
  ColoreCalvino,
  ComandoGrafico,
  Diagnostica,
  DriverAgenti,
  DriverAgentiRegistratore,
  DriverGrafico,
  DriverGraficoRegistratore,
  EsempioDidattico,
  EventoGrafico,
  FormaAgente,
  IdCategoriaEsempio,
  IntervalloSorgente,
  IstantaneaAgente,
  IstantaneaCella,
  IstantaneaMondoAgenti,
  IstantaneaStatoAgenti,
  IstantaneaStatoGrafico,
  LivelloEsempio,
  ModalitaEsempio,
  OpzioniEsecuzione,
  Posizione,
  RiferimentoCosmicomiche,
  RisultatoEsecuzione,
  RisultatoVerifica,
  SessioneCalvino,
  StatoInterazioneGrafica,
  TipoEventoGrafico,
  TracciaPenna,
  UnitaAngoli,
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
