import type {
  ComandoGrafico,
  DriverAgenti,
  DriverGrafico,
  IstantaneaMondoAgenti,
} from "@calvino/nucleo";
import {
  creaDriverAgentiP5,
  type DriverAgentiWeb,
} from "./agenti/driverAgentiP5.js";
import { creaControlloreConsole } from "./controllore.js";
import { creaAdattatoreFileBrowser } from "./fileBrowser.js";
import { creaDriverP5, type DriverGraficoWeb } from "./grafica/driverP5.js";
import type { IstanzaConsoleWeb, OpzioniMontaggio } from "./tipi.js";
import { creaVistaDomConsole, type VistaDomConsole } from "./vistaDom.js";

export function montaConsoleWeb(
  contenitore: HTMLElement,
  opzioni: OpzioniMontaggio = {},
): IstanzaConsoleWeb {
  const doc = contenitore.ownerDocument;
  const win = doc.defaultView ?? undefined;
  const adattatoreFile =
    opzioni.adattatoreFile ?? creaAdattatoreFileBrowser(doc, win);

  let vista: VistaDomConsole | null = null;
  let driverP5Interno: DriverGraficoWeb | null = null;
  let driverEffettivo: DriverGrafico | null = opzioni.driverGrafico ?? null;
  let driverAgentiP5Interno: DriverAgentiWeb | null = null;
  let driverAgentiEffettivo: DriverAgenti | null = opzioni.driverAgenti ?? null;

  const driverProxy: DriverGrafico = {
    eseguiComando(comando: ComandoGrafico): void {
      driverEffettivo?.eseguiComando(comando);
    },
    impostaAnimazione(attiva: boolean, fps: number): void {
      driverEffettivo?.impostaAnimazione(attiva, fps);
    },
    impostaFotogrammiAlSecondo(fps: number): void {
      driverEffettivo?.impostaFotogrammiAlSecondo(fps);
    },
    fermaCiclo(): void {
      driverEffettivo?.fermaCiclo();
    },
    riprendiCiclo(): void {
      driverEffettivo?.riprendiCiclo();
    },
    ridisegna(): void {
      driverEffettivo?.ridisegna();
    },
    azzera(): void {
      driverEffettivo?.azzera();
    },
  };

  const driverAgentiProxy: DriverAgenti = {
    aggiornaMondo(istantanea: IstantaneaMondoAgenti): void {
      driverAgentiEffettivo?.aggiornaMondo(istantanea);
    },
    impostaCiclo(attiva: boolean, pps: number): void {
      driverAgentiEffettivo?.impostaCiclo(attiva, pps);
    },
    impostaPassiAlSecondo(pps: number): void {
      driverAgentiEffettivo?.impostaPassiAlSecondo(pps);
    },
    ferma(): void {
      driverAgentiEffettivo?.ferma();
    },
    riprendi(): void {
      driverAgentiEffettivo?.riprendi();
    },
    azzera(): void {
      driverAgentiEffettivo?.azzera();
    },
  };

  const controllore = creaControlloreConsole({
    adattatoreFile,
    opzioniNucleo: opzioni.opzioniNucleo,
    driverGrafico: driverProxy,
    driverAgenti: driverAgentiProxy,
    suCambioStato: (stato) => {
      vista?.aggiorna(stato);
    },
  });

  vista = creaVistaDomConsole(contenitore, controllore, {
    focusAutomatico: opzioni.focusAutomatico,
    suSalvaImmagine: () => {
      if (opzioni.suSalvaImmagine) {
        opzioni.suSalvaImmagine();
      } else {
        driverP5Interno?.salvaImmagine("disegno");
      }
    },
    suSalvaImmagineMondo: () => {
      if (opzioni.suSalvaImmagineMondo) {
        opzioni.suSalvaImmagineMondo();
      } else {
        driverAgentiP5Interno?.salvaImmagine("simulazione");
      }
    },
  });

  if (!opzioni.driverGrafico) {
    driverP5Interno = creaDriverP5({
      contenitore: vista.areaTela,
      suFotogramma: () => controllore.eseguiFotogrammaGrafico(),
      suEvento: (evento) => controllore.notificaEventoGrafico(evento),
    });
    driverEffettivo = driverP5Interno;
  }

  if (!opzioni.driverAgenti) {
    driverAgentiP5Interno = creaDriverAgentiP5({
      contenitore: vista.areaMondo,
      suPasso: () => controllore.eseguiPassoAgenti(),
    });
    driverAgentiEffettivo = driverAgentiP5Interno;
  }

  return {
    controllore,
    distruggi(): void {
      driverP5Interno?.distruggi();
      driverP5Interno = null;
      driverEffettivo = null;
      driverAgentiP5Interno?.distruggi();
      driverAgentiP5Interno = null;
      driverAgentiEffettivo = null;
      vista?.distruggi();
      vista = null;
    },
  };
}
