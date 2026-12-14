import type { Diagnostica } from "@calvino/nucleo";
import { renderizzaCodiceEvidenziato } from "./evidenziatore.js";
import { contaRighe, etichettaRighe } from "./nomiFile.js";
import type { FileAttivo } from "./tipi.js";

export type EsitoEsecuzioneEditor =
  | {
      readonly tipo: "successo";
      readonly stampe: number;
    }
  | {
      readonly tipo: "errore";
      readonly errori: readonly Diagnostica[];
    };

export interface StatoPannelloCodice {
  readonly fileAttivo: FileAttivo | null;
  readonly disabilitato: boolean;
  readonly forzaSincroniaTesto: boolean;
}

export interface OpzioniPannelloCodice {
  readonly doc: Document;
  readonly suModificaSorgente: (sorgente: string) => void;
  readonly suEsegui: () => void;
  readonly suSalva: () => void;
  readonly suRipristina: () => void;
  readonly suApriConsole: () => void;
}

export interface PannelloCodiceDom {
  readonly elemento: HTMLElement;
  readonly campoCodice: HTMLTextAreaElement;
  aggiorna(stato: StatoPannelloCodice): void;
  mostraEsitoEsecuzione(esito: EsitoEsecuzioneEditor | null): void;
  focus(): void;
  distruggi(): void;
}

export function creaPannelloCodice(
  opzioni: OpzioniPannelloCodice,
): PannelloCodiceDom {
  const { doc } = opzioni;

  const elemento = doc.createElement("div");
  elemento.className =
    "calvino-pannello-tab calvino-pannello-codice calvino-pannello-tab--nascosto";
  elemento.setAttribute("role", "tabpanel");
  elemento.dataset.pannelloTab = "codice";
  elemento.setAttribute("aria-label", "Editor del codice sorgente Calvino");

  // Barra superiore dell'editor
  const barra = doc.createElement("div");
  barra.className = "calvino-barra-codice";

  const info = doc.createElement("div");
  info.className = "calvino-info-codice";

  const nomeFile = doc.createElement("span");
  nomeFile.className = "calvino-nome-codice";

  const metaRighe = doc.createElement("span");
  metaRighe.className = "calvino-meta-codice";

  const badgeModificato = doc.createElement("span");
  badgeModificato.className =
    "calvino-badge-modificato calvino-badge-modificato--nascosto";
  badgeModificato.textContent = "Modificato";

  info.appendChild(nomeFile);
  info.appendChild(metaRighe);
  info.appendChild(badgeModificato);

  const azioni = doc.createElement("div");
  azioni.className = "calvino-azioni-codice";

  const btnEsegui = doc.createElement("button");
  btnEsegui.type = "button";
  btnEsegui.className =
    "calvino-pulsante-codice calvino-pulsante-codice--primario";
  btnEsegui.dataset.azioneCodice = "esegui";
  btnEsegui.textContent = "Esegui";
  btnEsegui.title = "Esegui il codice sorgente (Ctrl+Invio)";
  btnEsegui.setAttribute("aria-label", "Esegui il codice sorgente nella console");

  const btnSalva = doc.createElement("button");
  btnSalva.type = "button";
  btnSalva.className = "calvino-pulsante-codice";
  btnSalva.dataset.azioneCodice = "salva";
  btnSalva.textContent = "Salva";
  btnSalva.title = "Salva il codice sorgente sul computer";
  btnSalva.setAttribute("aria-label", "Salva il codice sorgente sul disco");

  const btnRipristina = doc.createElement("button");
  btnRipristina.type = "button";
  btnRipristina.className =
    "calvino-pulsante-codice calvino-pulsante-codice--nascosto";
  btnRipristina.dataset.azioneCodice = "ripristina";
  btnRipristina.textContent = "Ripristina";
  btnRipristina.title = "Ripristina la versione originale del file caricato";
  btnRipristina.setAttribute(
    "aria-label",
    "Ripristina il codice sorgente originale",
  );

  azioni.appendChild(btnEsegui);
  azioni.appendChild(btnSalva);
  azioni.appendChild(btnRipristina);

  barra.appendChild(info);
  barra.appendChild(azioni);

  // Area editor con numeri di riga + strato evidenziato + textarea trasparente
  const areaEditor = doc.createElement("div");
  areaEditor.className = "calvino-editor-area";

  const numeriRiga = doc.createElement("div");
  numeriRiga.className = "calvino-editor-numeri";
  numeriRiga.setAttribute("aria-hidden", "true");

  const palco = doc.createElement("div");
  palco.className = "calvino-editor-palco";

  const preEvidenziato = doc.createElement("pre");
  preEvidenziato.className = "calvino-editor-evidenziato";
  preEvidenziato.setAttribute("aria-hidden", "true");

  const codeEvidenziato = doc.createElement("code");
  codeEvidenziato.className = "calvino-editor-codice";
  preEvidenziato.appendChild(codeEvidenziato);

  const campoCodice = doc.createElement("textarea");
  campoCodice.className = "calvino-editor-textarea";
  campoCodice.spellcheck = false;
  campoCodice.autocomplete = "off";
  campoCodice.setAttribute("autocorrect", "off");
  campoCodice.setAttribute("autocapitalize", "off");
  campoCodice.setAttribute("wrap", "off");
  campoCodice.setAttribute(
    "aria-label",
    "Codice sorgente Calvino modificabile",
  );

  palco.appendChild(preEvidenziato);
  palco.appendChild(campoCodice);

  areaEditor.appendChild(numeriRiga);
  areaEditor.appendChild(palco);

  // Barra di esito / diagnostica inline
  const barraEsito = doc.createElement("div");
  barraEsito.className = "calvino-codice-esito calvino-codice-esito--nascosto";
  barraEsito.setAttribute("role", "status");

  elemento.appendChild(barra);
  elemento.appendChild(areaEditor);
  elemento.appendChild(barraEsito);

  let ultimoSorgenteRenderizzato: string | null = null;

  const sincronizzaScorrimento = (): void => {
    preEvidenziato.scrollTop = campoCodice.scrollTop;
    preEvidenziato.scrollLeft = campoCodice.scrollLeft;
    numeriRiga.scrollTop = campoCodice.scrollTop;
  };

  const aggiornaStratoVisivo = (sorgente: string): void => {
    if (sorgente === ultimoSorgenteRenderizzato) {
      return;
    }
    ultimoSorgenteRenderizzato = sorgente;
    renderizzaCodiceEvidenziato(sorgente, codeEvidenziato, doc);

    const totaleRighe = Math.max(1, sorgente.split("\n").length);
    const numeri: string[] = [];
    for (let r = 1; r <= totaleRighe; r += 1) {
      numeri.push(String(r));
    }
    numeriRiga.textContent = numeri.join("\n");
    metaRighe.textContent = etichettaRighe(contaRighe(sorgente));
  };

  const mostraEsitoEsecuzione = (esito: EsitoEsecuzioneEditor | null): void => {
    barraEsito.textContent = "";
    barraEsito.className = "calvino-codice-esito";

    if (!esito) {
      barraEsito.classList.add("calvino-codice-esito--nascosto");
      return;
    }

    if (esito.tipo === "successo") {
      barraEsito.classList.add("calvino-codice-esito--successo");
      const testo = doc.createElement("span");
      testo.className = "calvino-codice-esito-testo";
      const parteStampe =
        esito.stampe > 0
          ? ` · ${esito.stampe === 1 ? "1 stampa" : `${esito.stampe} stampe`} in Console`
          : "";
      testo.textContent = `✓ Eseguito correttamente${parteStampe}`;
      barraEsito.appendChild(testo);

      if (esito.stampe > 0) {
        const btnConsole = doc.createElement("button");
        btnConsole.type = "button";
        btnConsole.className = "calvino-pulsante-codice";
        btnConsole.textContent = "Apri Console";
        btnConsole.addEventListener("click", () => opzioni.suApriConsole());
        barraEsito.appendChild(btnConsole);
      }
      return;
    }

    barraEsito.classList.add("calvino-codice-esito--errore");
    barraEsito.setAttribute("role", "alert");
    const primo = esito.errori[0];
    const contenitoreTesto = doc.createElement("div");
    contenitoreTesto.className = "calvino-codice-esito-dettagli";

    if (primo) {
      const rigaTitolo = doc.createElement("div");
      rigaTitolo.className = "calvino-codice-esito-titolo";
      const extra =
        esito.errori.length > 1
          ? ` (+ altri ${esito.errori.length - 1})`
          : "";
      rigaTitolo.textContent = `✖ ${primo.categoria} (riga ${primo.riga}, colonna ${primo.colonna}): ${primo.messaggio}${extra}`;
      contenitoreTesto.appendChild(rigaTitolo);

      if (primo.suggerimento) {
        const rigaSugg = doc.createElement("div");
        rigaSugg.className = "calvino-codice-esito-sugg";
        rigaSugg.textContent = `Suggerimento: ${primo.suggerimento}`;
        contenitoreTesto.appendChild(rigaSugg);
      }
    }

    const btnDettagli = doc.createElement("button");
    btnDettagli.type = "button";
    btnDettagli.className = "calvino-pulsante-codice";
    btnDettagli.textContent = "Vedi in Console";
    btnDettagli.addEventListener("click", () => opzioni.suApriConsole());

    barraEsito.appendChild(contenitoreTesto);
    barraEsito.appendChild(btnDettagli);
  };

  const suInput = (): void => {
    const valore = campoCodice.value;
    aggiornaStratoVisivo(valore);
    sincronizzaScorrimento();
    mostraEsitoEsecuzione(null);
    opzioni.suModificaSorgente(valore);
  };

  const suScroll = (): void => {
    sincronizzaScorrimento();
  };

  const suKeyDown = (evento: KeyboardEvent): void => {
    if (evento.isComposing) {
      return;
    }

    if ((evento.ctrlKey || evento.metaKey) && evento.key === "Enter") {
      evento.preventDefault();
      if (!btnEsegui.disabled) {
        opzioni.suEsegui();
      }
      return;
    }

    if (
      evento.key === "Tab" &&
      !evento.shiftKey &&
      !evento.ctrlKey &&
      !evento.metaKey &&
      !evento.altKey
    ) {
      evento.preventDefault();
      const inizio = campoCodice.selectionStart ?? 0;
      const fine = campoCodice.selectionEnd ?? inizio;
      const prima = campoCodice.value.slice(0, inizio);
      const dopo = campoCodice.value.slice(fine);
      campoCodice.value = `${prima}  ${dopo}`;
      const nuovaPos = inizio + 2;
      campoCodice.setSelectionRange(nuovaPos, nuovaPos);
      suInput();
    }
  };

  const suClickEsegui = (): void => {
    opzioni.suEsegui();
  };

  const suClickSalva = (): void => {
    opzioni.suSalva();
  };

  const suClickRipristina = (): void => {
    opzioni.suRipristina();
  };

  campoCodice.addEventListener("input", suInput);
  campoCodice.addEventListener("scroll", suScroll);
  campoCodice.addEventListener("keydown", suKeyDown);
  btnEsegui.addEventListener("click", suClickEsegui);
  btnSalva.addEventListener("click", suClickSalva);
  btnRipristina.addEventListener("click", suClickRipristina);

  return {
    elemento,
    campoCodice,

    aggiorna(stato: StatoPannelloCodice): void {
      const file = stato.fileAttivo;
      const disabilitato = stato.disabilitato || !file;

      btnEsegui.disabled = disabilitato;
      btnSalva.disabled = disabilitato;
      btnRipristina.disabled = disabilitato;
      campoCodice.disabled = stato.disabilitato;

      if (!file) {
        nomeFile.textContent = "";
        metaRighe.textContent = "";
        badgeModificato.classList.add("calvino-badge-modificato--nascosto");
        btnRipristina.classList.add("calvino-pulsante-codice--nascosto");
        if (campoCodice.value !== "") {
          campoCodice.value = "";
          aggiornaStratoVisivo("");
        }
        mostraEsitoEsecuzione(null);
        return;
      }

      nomeFile.textContent = file.nome;
      const modificato = Boolean(file.modificato);
      badgeModificato.classList.toggle(
        "calvino-badge-modificato--nascosto",
        !modificato,
      );
      btnRipristina.classList.toggle(
        "calvino-pulsante-codice--nascosto",
        !modificato,
      );

      if (stato.forzaSincroniaTesto || campoCodice.value !== file.sorgente) {
        campoCodice.value = file.sorgente;
        aggiornaStratoVisivo(file.sorgente);
        if (stato.forzaSincroniaTesto) {
          campoCodice.scrollTop = 0;
          campoCodice.scrollLeft = 0;
          sincronizzaScorrimento();
          mostraEsitoEsecuzione(null);
        }
      } else {
        aggiornaStratoVisivo(file.sorgente);
      }
    },

    mostraEsitoEsecuzione,

    focus(): void {
      if (!campoCodice.disabled) {
        campoCodice.focus();
      }
    },

    distruggi(): void {
      campoCodice.removeEventListener("input", suInput);
      campoCodice.removeEventListener("scroll", suScroll);
      campoCodice.removeEventListener("keydown", suKeyDown);
      btnEsegui.removeEventListener("click", suClickEsegui);
      btnSalva.removeEventListener("click", suClickSalva);
      btnRipristina.removeEventListener("click", suClickRipristina);
      elemento.remove();
    },
  };
}
