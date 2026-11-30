import type {
  OpzioniEsecuzione,
  RisultatoEsecuzione,
  RisultatoVerifica,
} from "../diagnostica/tipi.js";
import type { AmbienteValori } from "../esecutore/ambiente.js";
import { eseguiAST } from "../esecutore/interprete.js";
import { creaAmbienteValoriBase } from "../esecutore/libreriaStandard.js";
import { analizzaLessico } from "../lessico/lexer.js";
import { analizzaSintassi } from "../sintassi/parser.js";
import type { AmbienteTipi } from "../tipi/ambienteTipi.js";
import { controllaProgramma, creaAmbienteTipiBase } from "../tipi/controllore.js";

export interface SessioneCalvino {
  valuta(sorgente: string, opzioni?: OpzioniEsecuzione): RisultatoEsecuzione;
  eseguiFile(sorgente: string, opzioni?: OpzioniEsecuzione): RisultatoEsecuzione;
  verifica(sorgente: string, origine?: string): RisultatoVerifica;
  azzera(): void;
  elencoSimboliUtente(): readonly string[];
}

export function creaSessione(opzioniPredefinite: OpzioniEsecuzione = {}): SessioneCalvino {
  let ambienteTipi: AmbienteTipi = creaAmbienteTipiBase();
  let ambienteValori: AmbienteValori = creaAmbienteValoriBase();

  function fondiOpzioni(
    opzioni?: OpzioniEsecuzione,
    originePredefinita = "console",
  ): OpzioniEsecuzione {
    return {
      origine: opzioni?.origine ?? opzioniPredefinite.origine ?? originePredefinita,
      suStampa: opzioni?.suStampa ?? opzioniPredefinite.suStampa,
      maxProfonditaRicorsione:
        opzioni?.maxProfonditaRicorsione ?? opzioniPredefinite.maxProfonditaRicorsione,
      maxPassiEsecuzione:
        opzioni?.maxPassiEsecuzione ?? opzioniPredefinite.maxPassiEsecuzione,
    };
  }

  return {
    valuta(sorgente: string, opzioni?: OpzioniEsecuzione): RisultatoEsecuzione {
      const opz = fondiOpzioni(opzioni, "console");
      const origine = opz.origine ?? "console";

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

      const controllo = controllaProgramma(sintassi.programma, sorgente, ambienteTipi);
      if (controllo.errori.length > 0) {
        return {
          successo: false,
          haValore: false,
          stampe: [],
          errori: controllo.errori,
        };
      }

      const snapshotValori = ambienteValori.salvaSnapshot();
      const esecuzione = eseguiAST(sintassi.programma, sorgente, opz, ambienteValori, true);
      if (!esecuzione.successo) {
        ambienteValori.ripristinaSnapshot(snapshotValori);
        return {
          successo: false,
          haValore: false,
          stampe: esecuzione.stampe,
          errori: esecuzione.errori,
        };
      }

      ambienteTipi = controllo.ambienteFinale;
      return {
        successo: true,
        haValore: esecuzione.haValore,
        valore: esecuzione.valore,
        stampe: esecuzione.stampe,
        errori: [],
      };
    },

    eseguiFile(sorgente: string, opzioni?: OpzioniEsecuzione): RisultatoEsecuzione {
      const opz = fondiOpzioni(opzioni, "programma.calvino");
      const origine = opz.origine ?? "programma.calvino";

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

      const nuoviTipi = creaAmbienteTipiBase();
      const controllo = controllaProgramma(sintassi.programma, sorgente, nuoviTipi);
      if (controllo.errori.length > 0) {
        return {
          successo: false,
          haValore: false,
          stampe: [],
          errori: controllo.errori,
        };
      }

      const nuoviValori = creaAmbienteValoriBase();
      const esecuzione = eseguiAST(sintassi.programma, sorgente, opz, nuoviValori, true);
      if (!esecuzione.successo) {
        return {
          successo: false,
          haValore: false,
          stampe: esecuzione.stampe,
          errori: esecuzione.errori,
        };
      }

      // Sostituzione atomica dello stato solo in caso di successo
      ambienteTipi = controllo.ambienteFinale;
      ambienteValori = esecuzione.ambienteFinale;
      return {
        successo: true,
        haValore: esecuzione.haValore,
        valore: esecuzione.valore,
        stampe: esecuzione.stampe,
        errori: [],
      };
    },

    verifica(sorgente: string, origine = "console"): RisultatoVerifica {
      const lessico = analizzaLessico(sorgente, origine);
      if (lessico.errori.length > 0) {
        return { valido: false, errori: lessico.errori };
      }
      const sintassi = analizzaSintassi(lessico.token, sorgente, origine);
      if (sintassi.errori.length > 0) {
        return { valido: false, errori: sintassi.errori };
      }
      const controllo = controllaProgramma(sintassi.programma, sorgente, ambienteTipi);
      return {
        valido: controllo.errori.length === 0,
        errori: controllo.errori,
      };
    },

    azzera(): void {
      ambienteTipi = creaAmbienteTipiBase();
      ambienteValori = creaAmbienteValoriBase();
    },

    elencoSimboliUtente(): readonly string[] {
      return ambienteValori.nomiUtente();
    },
  };
}
