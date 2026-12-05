export { attivaEstensione, type OpzioniAttivazione } from "./attivazione.js";
export {
  VOCI_GENERALI,
  VOCI_GLOBALI,
  VOCI_LIBRERIE,
  VOCI_MEMBRI_AGENTI,
  VOCI_MEMBRI_GRAFICA,
  VOCI_MEMBRI_MATEMATICA,
  VOCI_PAROLE_CHIAVE,
  VOCI_TIPI,
  ottieniMembriSpazioNomi,
  trovaVoceAssistenza,
  type SpazioNomiAssistenza,
  type TipoVoceAssistenza,
  type VoceAssistenza,
} from "./catalogoAssistenza.js";
export { calcolaCompletamenti } from "./completamento.js";
export { analizzaDocumentoCalvino, type SegnalazioneEditor } from "./diagnostica.js";
export {
  creaVociQuickPickEsempi,
  ottieniEsempioPerId,
  type VoceQuickPickEsempio,
} from "./esempi.js";
export { eseguiDocumentoCalvino, type RisultatoEsecuzioneEditor } from "./esecutore.js";
export { calcolaHover, type SchedaHover } from "./hover.js";
export type {
  ApiVscode,
  CanaleOutputVscode,
  CollezioneDiagnosticaVscode,
  ContestoEstensioneVscode,
  DiagnosticaVscode,
  DocumentoTestoVscode,
  EditorTestoVscode,
  ElementoCompletamentoVscode,
  EventoModificaDocumentoVscode,
  IntervalloVscode,
  OggettoRilasciabileVscode,
  PosizioneVscode,
  UriVscode,
  VoceQuickPickVscode,
} from "./tipiVscode.js";
