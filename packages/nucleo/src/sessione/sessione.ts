import {
  azzeraStatoMondoAgenti,
  creaStatoMondoAgenti,
  notificaDriverAgenti,
} from "../agenti/mondo.js";
import type {
  IstantaneaStatoAgenti,
  StatoMondoAgenti,
} from "../agenti/tipiAgenti.js";
import type {
  OpzioniEsecuzione,
  RisultatoEsecuzione,
  RisultatoVerifica,
} from "../diagnostica/tipi.js";
import type { AmbienteValori } from "../esecutore/ambiente.js";
import { eseguiAST, eseguiCallbackUtente } from "../esecutore/interprete.js";
import { creaAmbienteValoriBase } from "../esecutore/libreriaStandard.js";
import { valoreTesto } from "../esecutore/valori.js";
import {
  azzeraStatoTelaNucleo,
  creaStatoTelaNucleo,
  type EventoGrafico,
  type IstantaneaStatoGrafico,
  type StatoTelaNucleo,
} from "../grafica/tipiGrafica.js";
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
  eseguiFotogramma(): RisultatoEsecuzione;
  notificaEventoGrafico(evento: EventoGrafico): RisultatoEsecuzione;
  statoGrafico(): IstantaneaStatoGrafico;
  fermaAnimazioneGrafica(): void;
  riprendiAnimazioneGrafica(): void;
  chiudiTelaGrafica(): void;
  eseguiPassoAgenti(): RisultatoEsecuzione;
  statoAgenti(): IstantaneaStatoAgenti;
  fermaSimulazioneAgenti(): void;
  riprendiSimulazioneAgenti(): void;
  chiudiMondoAgenti(): void;
}

export function creaSessione(opzioniPredefinite: OpzioniEsecuzione = {}): SessioneCalvino {
  let statoGrafico: StatoTelaNucleo = creaStatoTelaNucleo(
    opzioniPredefinite.driverGrafico ?? null,
  );
  let statoAgenti: StatoMondoAgenti = creaStatoMondoAgenti(
    opzioniPredefinite.driverAgenti ?? null,
  );
  statoAgenti.suMondoCreato = () => {
    if (statoGrafico.animazioneAttiva) {
      statoGrafico.animazioneAttiva = false;
      statoGrafico.driver?.fermaCiclo();
    }
  };

  let ambienteTipi: AmbienteTipi = creaAmbienteTipiBase();
  let ambienteValori: AmbienteValori = creaAmbienteValoriBase(statoGrafico, statoAgenti);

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
      driverGrafico: opzioni?.driverGrafico ?? opzioniPredefinite.driverGrafico,
      suErroreGrafico: opzioni?.suErroreGrafico ?? opzioniPredefinite.suErroreGrafico,
      driverAgenti: opzioni?.driverAgenti ?? opzioniPredefinite.driverAgenti,
      suErroreAgenti: opzioni?.suErroreAgenti ?? opzioniPredefinite.suErroreAgenti,
    };
  }

  function eseguiCallbackGraficoConGestione(
    callback: NonNullable<StatoTelaNucleo["fnAnima"]>,
    argomenti: readonly ReturnType<typeof valoreTesto>[],
  ): RisultatoEsecuzione {
    const opz = fondiOpzioni(undefined, "console");
    statoGrafico.sorgenteCorrente = callback.sorgente;
    const res = eseguiCallbackUtente(
      callback.fn,
      argomenti,
      callback.sorgente,
      callback.intervallo,
      opz,
    );

    if (!res.successo) {
      statoGrafico.animazioneAttiva = false;
      statoGrafico.driver?.fermaCiclo();
      if (res.errori[0]) {
        opz.suErroreGrafico?.(res.errori[0]);
      }
    }

    return {
      successo: res.successo,
      haValore: res.haValore,
      valore: res.valore,
      stampe: res.stampe,
      errori: res.errori,
    };
  }

  return {
    valuta(sorgente: string, opzioni?: OpzioniEsecuzione): RisultatoEsecuzione {
      const opz = fondiOpzioni(opzioni, "console");
      const origine = opz.origine ?? "console";

      if (opz.driverGrafico && statoGrafico.driver !== opz.driverGrafico) {
        statoGrafico.driver = opz.driverGrafico;
      }
      if (opz.driverAgenti && statoAgenti.driver !== opz.driverAgenti) {
        statoAgenti.driver = opz.driverAgenti;
      }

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

      const telaPrima = statoGrafico.telaCreata;
      statoGrafico.sorgenteCorrente = sorgente;
      statoAgenti.sorgenteCorrente = sorgente;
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

      if (!telaPrima && statoGrafico.telaCreata && statoAgenti.simulazioneAttiva) {
        statoAgenti.simulazioneAttiva = false;
        statoAgenti.driver?.ferma();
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
      const driverGraficoAttivo = opz.driverGrafico ?? statoGrafico.driver;
      const driverAgentiAttivo = opz.driverAgenti ?? statoAgenti.driver;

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

      const eraAnimataGrafica = statoGrafico.animazioneAttiva;
      const eraAttivaAgenti = statoAgenti.simulazioneAttiva;
      if (eraAnimataGrafica) {
        statoGrafico.driver?.fermaCiclo();
      }
      if (eraAttivaAgenti) {
        statoAgenti.driver?.ferma();
      }

      const nuovoStatoGrafico = creaStatoTelaNucleo(driverGraficoAttivo);
      nuovoStatoGrafico.sorgenteCorrente = sorgente;
      const nuovoStatoAgenti = creaStatoMondoAgenti(driverAgentiAttivo);
      nuovoStatoAgenti.sorgenteCorrente = sorgente;
      nuovoStatoAgenti.suMondoCreato = () => {
        if (nuovoStatoGrafico.animazioneAttiva) {
          nuovoStatoGrafico.animazioneAttiva = false;
          nuovoStatoGrafico.driver?.fermaCiclo();
        }
      };

      const nuoviValori = creaAmbienteValoriBase(nuovoStatoGrafico, nuovoStatoAgenti);
      const esecuzione = eseguiAST(sintassi.programma, sorgente, opz, nuoviValori, true);
      if (!esecuzione.successo) {
        if (eraAnimataGrafica) {
          statoGrafico.driver?.riprendiCiclo();
        }
        if (eraAttivaAgenti) {
          statoAgenti.driver?.riprendi();
        }
        return {
          successo: false,
          haValore: false,
          stampe: esecuzione.stampe,
          errori: esecuzione.errori,
        };
      }

      // Sostituzione atomica dello stato solo in caso di successo
      if (!nuovoStatoGrafico.telaCreata && statoGrafico.telaCreata) {
        driverGraficoAttivo?.azzera();
      }
      if (!nuovoStatoAgenti.mondoCreato && statoAgenti.mondoCreato) {
        driverAgentiAttivo?.azzera();
      }
      statoGrafico = nuovoStatoGrafico;
      statoAgenti = nuovoStatoAgenti;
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
      azzeraStatoTelaNucleo(statoGrafico);
      azzeraStatoMondoAgenti(statoAgenti);
      ambienteTipi = creaAmbienteTipiBase();
      ambienteValori = creaAmbienteValoriBase(statoGrafico, statoAgenti);
    },

    elencoSimboliUtente(): readonly string[] {
      return ambienteValori.nomiUtente();
    },

    eseguiFotogramma(): RisultatoEsecuzione {
      if (!statoGrafico.telaCreata || !statoGrafico.animazioneAttiva || !statoGrafico.fnAnima) {
        return {
          successo: true,
          haValore: false,
          stampe: [],
          errori: [],
        };
      }
      statoGrafico.fotogramma += 1;
      return eseguiCallbackGraficoConGestione(statoGrafico.fnAnima, []);
    },

    notificaEventoGrafico(evento: EventoGrafico): RisultatoEsecuzione {
      switch (evento.tipo) {
        case "movimentoMouse":
          statoGrafico.interazione.mouseX = evento.x;
          statoGrafico.interazione.mouseY = evento.y;
          break;
        case "pressioneMouse":
          statoGrafico.interazione.mouseX = evento.x;
          statoGrafico.interazione.mouseY = evento.y;
          statoGrafico.interazione.mousePremuto = true;
          break;
        case "rilascioMouse":
          statoGrafico.interazione.mouseX = evento.x;
          statoGrafico.interazione.mouseY = evento.y;
          statoGrafico.interazione.mousePremuto = false;
          break;
        case "clickMouse":
          statoGrafico.interazione.mouseX = evento.x;
          statoGrafico.interazione.mouseY = evento.y;
          break;
        case "tastoPremuto":
          statoGrafico.interazione.tastoPremuto = true;
          statoGrafico.interazione.tasto = evento.tasto;
          break;
        case "tastoRilasciato":
          statoGrafico.interazione.tastoPremuto = false;
          statoGrafico.interazione.tasto = evento.tasto;
          break;
      }

      if (!statoGrafico.telaCreata) {
        return { successo: true, haValore: false, stampe: [], errori: [] };
      }

      const callback = statoGrafico.gestoriEventi.get(evento.tipo);
      if (!callback) {
        return { successo: true, haValore: false, stampe: [], errori: [] };
      }

      const argomenti =
        evento.tipo === "tastoPremuto" || evento.tipo === "tastoRilasciato"
          ? [valoreTesto(evento.tasto)]
          : [];

      return eseguiCallbackGraficoConGestione(callback, argomenti);
    },

    statoGrafico(): IstantaneaStatoGrafico {
      return {
        telaCreata: statoGrafico.telaCreata,
        larghezza: statoGrafico.larghezza,
        altezza: statoGrafico.altezza,
        haAnimazione: statoGrafico.fnAnima !== null,
        animazioneAttiva: statoGrafico.animazioneAttiva,
        fotogramma: statoGrafico.fotogramma,
      };
    },

    fermaAnimazioneGrafica(): void {
      if (!statoGrafico.telaCreata) return;
      statoGrafico.animazioneAttiva = false;
      statoGrafico.driver?.fermaCiclo();
    },

    riprendiAnimazioneGrafica(): void {
      if (!statoGrafico.telaCreata || !statoGrafico.fnAnima) return;
      statoGrafico.animazioneAttiva = true;
      statoGrafico.driver?.riprendiCiclo();
    },

    chiudiTelaGrafica(): void {
      azzeraStatoTelaNucleo(statoGrafico);
    },

    eseguiPassoAgenti(): RisultatoEsecuzione {
      if (!statoAgenti.mondoCreato || !statoAgenti.fnPasso) {
        return {
          successo: true,
          haValore: false,
          stampe: [],
          errori: [],
        };
      }

      const opz = fondiOpzioni(undefined, "console");
      const cb = statoAgenti.fnPasso;
      statoAgenti.passo += 1;
      statoAgenti.sorgenteCorrente = cb.sorgente;

      const res = eseguiCallbackUtente(cb.fn, [], cb.sorgente, cb.intervallo, opz);
      if (!res.successo) {
        statoAgenti.simulazioneAttiva = false;
        statoAgenti.driver?.ferma();
        notificaDriverAgenti(statoAgenti);
        if (res.errori[0]) {
          opz.suErroreAgenti?.(res.errori[0]);
        }
        return {
          successo: false,
          haValore: false,
          stampe: res.stampe,
          errori: res.errori,
        };
      }

      notificaDriverAgenti(statoAgenti);
      return {
        successo: true,
        haValore: res.haValore,
        valore: res.valore,
        stampe: res.stampe,
        errori: [],
      };
    },

    statoAgenti(): IstantaneaStatoAgenti {
      return {
        mondoCreato: statoAgenti.mondoCreato,
        larghezza: statoAgenti.larghezza,
        altezza: statoAgenti.altezza,
        passo: statoAgenti.passo,
        numeroAgenti: statoAgenti.agenti.length,
        haPassoAutomatico: statoAgenti.fnPasso !== null,
        simulazioneAttiva: statoAgenti.simulazioneAttiva,
      };
    },

    fermaSimulazioneAgenti(): void {
      if (!statoAgenti.mondoCreato) return;
      statoAgenti.simulazioneAttiva = false;
      statoAgenti.driver?.ferma();
      notificaDriverAgenti(statoAgenti);
    },

    riprendiSimulazioneAgenti(): void {
      if (!statoAgenti.mondoCreato || !statoAgenti.fnPasso) return;
      statoAgenti.simulazioneAttiva = true;
      statoAgenti.driver?.riprendi();
      notificaDriverAgenti(statoAgenti);
    },

    chiudiMondoAgenti(): void {
      azzeraStatoMondoAgenti(statoAgenti);
    },
  };
}
