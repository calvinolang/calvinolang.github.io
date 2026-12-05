import {
  creaDriverAgentiRegistratore,
  creaDriverGraficoRegistratore,
  esegui,
  formattaDiagnosticaTesto,
  formattaValore,
} from "@calvino/nucleo";

export interface RisultatoEsecuzioneEditor {
  readonly successo: boolean;
  readonly righeOutput: readonly string[];
  readonly erroriFormattati: readonly string[];
  readonly haUsatoGrafica: boolean;
  readonly haUsatoAgenti: boolean;
}

export function eseguiDocumentoCalvino(
  sorgente: string,
  origine = "documento.calvino",
  maxPassiEsecuzione?: number,
): RisultatoEsecuzioneEditor {
  const driverGrafico = creaDriverGraficoRegistratore();
  const driverAgenti = creaDriverAgentiRegistratore();

  const risultato = esegui(sorgente, {
    origine,
    driverGrafico,
    driverAgenti,
    ...(maxPassiEsecuzione !== undefined ? { maxPassiEsecuzione } : {}),
  });

  const haUsatoGrafica = driverGrafico.haCreatoTela();
  const haUsatoAgenti = driverAgenti.haCreatoMondo();

  if (!risultato.successo) {
    return {
      successo: false,
      righeOutput: [...risultato.stampe],
      erroriFormattati: risultato.errori.map((e) => formattaDiagnosticaTesto(e)),
      haUsatoGrafica,
      haUsatoAgenti,
    };
  }

  const righeOutput: string[] = [...risultato.stampe];
  if (risultato.haValore && risultato.valore) {
    righeOutput.push(`↳ ${formattaValore(risultato.valore, "console")}`);
  }
  if (haUsatoGrafica) {
    righeOutput.push(
      "Nota: questo programma usa la libreria Grafica. Apri la console web di Calvino per visualizzare la tela.",
    );
  }
  if (haUsatoAgenti) {
    righeOutput.push(
      "Nota: questo programma usa la libreria Agenti. Apri la console web di Calvino per visualizzare la simulazione.",
    );
  }

  return {
    successo: true,
    righeOutput,
    erroriFormattati: [],
    haUsatoGrafica,
    haUsatoAgenti,
  };
}
