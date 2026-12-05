import { verifica, type Diagnostica } from "@calvino/nucleo";

export interface SegnalazioneEditor {
  readonly codice: string;
  readonly categoria: string;
  readonly rigaInizio: number;
  readonly colonnaInizio: number;
  readonly rigaFine: number;
  readonly colonnaFine: number;
  readonly messaggio: string;
  readonly sorgente: "Calvino";
}

function convertiDiagnostica(
  d: Diagnostica,
  righeDocumento: readonly string[],
): SegnalazioneEditor {
  const maxRiga = Math.max(0, righeDocumento.length - 1);
  const rigaInizio = Math.min(maxRiga, Math.max(0, d.riga - 1));
  const rigaTesto = righeDocumento[rigaInizio] ?? "";
  const colonnaInizio = Math.min(rigaTesto.length, Math.max(0, d.colonna - 1));
  const lunghezza = Math.max(1, d.lunghezza);
  const colonnaFine =
    rigaTesto.length === 0
      ? 0
      : Math.min(rigaTesto.length, Math.max(colonnaInizio + 1, colonnaInizio + lunghezza));

  const messaggio = `${d.categoria}\nCosa è successo: ${d.messaggio}\nSuggerimento: ${d.suggerimento}`;

  return {
    codice: d.codice,
    categoria: d.categoria,
    rigaInizio,
    colonnaInizio,
    rigaFine: rigaInizio,
    colonnaFine,
    messaggio,
    sorgente: "Calvino",
  };
}

export function analizzaDocumentoCalvino(
  sorgente: string,
  origine = "documento.calvino",
): readonly SegnalazioneEditor[] {
  const esito = verifica(sorgente, origine);
  if (esito.valido) {
    return [];
  }
  const righe = sorgente.replace(/\r\n/g, "\n").split("\n");
  return esito.errori.map((d) => convertiDiagnostica(d, righe));
}
