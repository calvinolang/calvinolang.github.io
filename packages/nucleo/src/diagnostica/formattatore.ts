import type { CategoriaErrore, Diagnostica, IntervalloSorgente } from "./tipi.js";

export function estraiRigaSorgente(sorgente: string, riga: number): string {
  const righe = sorgente.split(/\r?\n/);
  const indice = Math.max(0, Math.min(riga - 1, righe.length - 1));
  return righe[indice] ?? "";
}

export function creaDiagnostica(parametri: {
  readonly codice: string;
  readonly categoria: CategoriaErrore;
  readonly intervallo: IntervalloSorgente;
  readonly sorgente: string;
  readonly messaggio: string;
  readonly suggerimento: string;
}): Diagnostica {
  const riga = Math.max(1, Math.trunc(parametri.intervallo.riga));
  const colonna = Math.max(1, Math.trunc(parametri.intervallo.colonna));
  const lunghezza = Math.max(1, Math.trunc(parametri.intervallo.lunghezza));
  const rigaCodice = estraiRigaSorgente(parametri.sorgente, riga);

  return {
    codice: parametri.codice,
    categoria: parametri.categoria,
    origine: parametri.intervallo.origine,
    riga,
    colonna,
    lunghezza,
    rigaCodice,
    messaggio: parametri.messaggio,
    suggerimento: parametri.suggerimento,
  };
}

export function formattaDiagnosticaTesto(diagnostica: Diagnostica): string {
  const numRiga = String(diagnostica.riga);
  const margine = " ".repeat(numRiga.length);
  const prefissoSpazi = " ".repeat(Math.max(0, diagnostica.colonna - 1));
  const frecce = "^".repeat(Math.max(1, diagnostica.lunghezza));

  const righe: string[] = [
    `✖ ${diagnostica.categoria} in ${diagnostica.origine} (riga ${diagnostica.riga}, colonna ${diagnostica.colonna})`,
    `  ${numRiga} │ ${diagnostica.rigaCodice}`,
    `  ${margine} │ ${prefissoSpazi}${frecce}`,
    `  Cosa è successo: ${diagnostica.messaggio}`,
    `  Suggerimento: ${diagnostica.suggerimento}`,
  ];

  return righe.join("\n");
}
