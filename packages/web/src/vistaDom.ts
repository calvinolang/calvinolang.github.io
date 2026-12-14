import {
  CATEGORIE_ESEMPI,
  type Diagnostica,
  type EsempioDidattico,
  type IdCategoriaEsempio,
} from "@calvino/nucleo";
import { creaPannelloMondo } from "./agenti/pannelloMondo.js";
import { creaPannelloCodice } from "./editorCodice.js";
import { leggiFileBrowser } from "./fileBrowser.js";
import { creaPannelloTela } from "./grafica/pannelloTela.js";
import iconaCalvino from "./risorse/calvino-icona.png";
import type {
  ControlloreConsoleWeb,
  StatoConsoleWeb,
  VoceTrascrizione,
} from "./tipi.js";

const PROMPT_PRINCIPALE = "calvino ❯ ";
const PROMPT_CONTINUAZIONE = "      ··· ";

function cursoreSuPrimaRiga(campo: HTMLTextAreaElement): boolean {
  const pos = campo.selectionStart ?? 0;
  return !campo.value.slice(0, pos).includes("\n");
}

function cursoreSuUltimaRiga(campo: HTMLTextAreaElement): boolean {
  const pos = campo.selectionEnd ?? campo.value.length;
  return !campo.value.slice(pos).includes("\n");
}

function creaElementoDiagnostica(d: Diagnostica, doc: Document): HTMLElement {
  const pannello = doc.createElement("div");
  pannello.className = "calvino-pannello-diagnostica";
  pannello.setAttribute("role", "alert");

  const intestazione = doc.createElement("div");
  intestazione.className = "calvino-diag-intestazione";
  intestazione.textContent = `✖ ${d.categoria} in ${d.origine} (riga ${d.riga}, colonna ${d.colonna})`;
  pannello.appendChild(intestazione);

  const numRiga = String(d.riga);
  const margine = " ".repeat(numRiga.length);
  const prefissoSpazi = " ".repeat(Math.max(0, d.colonna - 1));
  const frecce = "^".repeat(Math.max(1, d.lunghezza));

  const rigaCodice = doc.createElement("div");
  rigaCodice.className = "calvino-diag-codice";
  const spanNum = doc.createElement("span");
  spanNum.className = "calvino-diag-margine";
  spanNum.textContent = `  ${numRiga} │ `;
  const spanSorgente = doc.createElement("span");
  spanSorgente.className = "calvino-diag-riga-sorgente";
  spanSorgente.textContent = d.rigaCodice;
  rigaCodice.appendChild(spanNum);
  rigaCodice.appendChild(spanSorgente);
  pannello.appendChild(rigaCodice);

  const rigaIndicatore = doc.createElement("div");
  rigaIndicatore.className = "calvino-diag-indicatore";
  const spanMargine = doc.createElement("span");
  spanMargine.className = "calvino-diag-margine";
  spanMargine.textContent = `  ${margine} │ ${prefissoSpazi}`;
  const spanFrecce = doc.createElement("span");
  spanFrecce.className = "calvino-diag-frecce";
  spanFrecce.textContent = frecce;
  rigaIndicatore.appendChild(spanMargine);
  rigaIndicatore.appendChild(spanFrecce);
  pannello.appendChild(rigaIndicatore);

  const spiegazione = doc.createElement("div");
  spiegazione.className = "calvino-diag-spiegazione";
  const etichettaCosa = doc.createElement("span");
  etichettaCosa.className = "calvino-diag-etichetta-cosa";
  etichettaCosa.textContent = "Cosa è successo: ";
  const testoCosa = doc.createElement("span");
  testoCosa.textContent = d.messaggio;
  spiegazione.appendChild(etichettaCosa);
  spiegazione.appendChild(testoCosa);
  pannello.appendChild(spiegazione);

  const suggerimento = doc.createElement("div");
  suggerimento.className = "calvino-diag-suggerimento";
  const etichettaSugg = doc.createElement("span");
  etichettaSugg.className = "calvino-diag-etichetta-sugg";
  etichettaSugg.textContent = "Suggerimento: ";
  const testoSugg = doc.createElement("span");
  testoSugg.textContent = d.suggerimento;
  suggerimento.appendChild(etichettaSugg);
  suggerimento.appendChild(testoSugg);
  pannello.appendChild(suggerimento);

  return pannello;
}

function creaElementoCatalogoEsempi(
  categoriaFiltro: IdCategoriaEsempio | null,
  esempi: readonly EsempioDidattico[],
  doc: Document,
  suAvviaEsempio: (id: string) => void,
): HTMLElement {
  const contenitore = doc.createElement("div");
  contenitore.className = "calvino-catalogo-esempi";

  const intestazione = doc.createElement("div");
  intestazione.className = "calvino-catalogo-intestazione";
  const catInfo = categoriaFiltro
    ? CATEGORIE_ESEMPI.find((c) => c.id === categoriaFiltro)
    : undefined;
  intestazione.textContent = catInfo
    ? `Esempi Calvino — ${catInfo.etichetta}`
    : "Catalogo degli esempi Calvino";
  contenitore.appendChild(intestazione);

  const categorie = categoriaFiltro
    ? CATEGORIE_ESEMPI.filter((c) => c.id === categoriaFiltro)
    : CATEGORIE_ESEMPI;

  for (const cat of categorie) {
    const gruppoEsempi = esempi.filter((e) => e.categoria === cat.id);
    if (gruppoEsempi.length === 0) continue;

    const sezione = doc.createElement("div");
    sezione.className = "calvino-catalogo-gruppo";

    const titoloGruppo = doc.createElement("div");
    titoloGruppo.className = "calvino-catalogo-categoria";
    titoloGruppo.textContent = `${cat.etichetta} — ${cat.descrizione}`;
    sezione.appendChild(titoloGruppo);

    const elenco = doc.createElement("div");
    elenco.className = "calvino-catalogo-elenco";

    for (const es of gruppoEsempi) {
      const riga = doc.createElement("div");
      riga.className = "calvino-catalogo-riga";

      const btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "calvino-catalogo-pulsante";
      btn.dataset.esempioId = es.id;
      btn.textContent = `/esempio ${es.id}`;
      btn.setAttribute("aria-label", `Avvia esempio ${es.titolo}`);
      btn.addEventListener("click", () => suAvviaEsempio(es.id));

      const titolo = doc.createElement("span");
      titolo.className = "calvino-catalogo-titolo";
      titolo.textContent = es.titolo;

      const etichetta = doc.createElement("span");
      etichetta.className = "calvino-catalogo-meta";
      etichetta.textContent = `[${es.livello} · ${es.modalita}]`;

      riga.appendChild(btn);
      riga.appendChild(titolo);
      riga.appendChild(etichetta);
      elenco.appendChild(riga);
    }

    sezione.appendChild(elenco);
    contenitore.appendChild(sezione);
  }

  const nota = doc.createElement("div");
  nota.className = "calvino-catalogo-nota";
  nota.textContent =
    "Clicca un esempio oppure digita /esempio <identificatore> (es. /esempio spirale_logaritmica).";
  contenitore.appendChild(nota);

  return contenitore;
}

function creaElementoVoce(
  voce: VoceTrascrizione,
  doc: Document,
  suAvviaEsempio: (id: string) => void,
): HTMLElement {
  switch (voce.tipo) {
    case "intestazione": {
      const box = doc.createElement("header");
      box.className = "calvino-intestazione";

      const icona = doc.createElement("img");
      icona.className = "calvino-intestazione-icona";
      icona.src = iconaCalvino;
      icona.alt = "Icona di Calvino";

      const testi = doc.createElement("div");
      testi.className = "calvino-intestazione-testi";

      const titolo = doc.createElement("div");
      titolo.className = "calvino-intestazione-titolo";
      titolo.textContent = voce.titolo;
      const sottotitolo = doc.createElement("div");
      sottotitolo.className = "calvino-intestazione-sottotitolo";
      sottotitolo.textContent = voce.sottotitolo;

      testi.appendChild(titolo);
      testi.appendChild(sottotitolo);
      box.appendChild(icona);
      box.appendChild(testi);
      return box;
    }

    case "input": {
      const blocco = doc.createElement("div");
      blocco.className = "calvino-voce-input";
      voce.righe.forEach((riga, indice) => {
        const elemRiga = doc.createElement("div");
        elemRiga.className = "calvino-riga-input";
        const eContinuazione = Boolean(voce.continuazione) || indice > 0;
        const promptSpan = doc.createElement("span");
        promptSpan.className = eContinuazione
          ? "calvino-prompt-continuazione"
          : "calvino-prompt-principale";
        promptSpan.textContent = eContinuazione
          ? PROMPT_CONTINUAZIONE
          : PROMPT_PRINCIPALE;

        const testoSpan = doc.createElement("span");
        testoSpan.className = "calvino-testo-input";
        testoSpan.textContent = riga;

        elemRiga.appendChild(promptSpan);
        elemRiga.appendChild(testoSpan);
        blocco.appendChild(elemRiga);
      });
      return blocco;
    }

    case "stampa": {
      const elem = doc.createElement("div");
      elem.className = "calvino-voce-stampa";
      elem.textContent = voce.testo;
      return elem;
    }

    case "valore": {
      const elem = doc.createElement("div");
      elem.className = "calvino-voce-valore";
      const simbolo = doc.createElement("span");
      simbolo.className = "calvino-simbolo-valore";
      simbolo.textContent = "↳";
      const testo = doc.createElement("span");
      testo.className = "calvino-testo-valore";
      testo.textContent = voce.testoFormattato;
      elem.appendChild(simbolo);
      elem.appendChild(testo);
      return elem;
    }

    case "aiuto": {
      const elem = doc.createElement("div");
      elem.className = "calvino-voce-aiuto";
      elem.textContent = voce.testo;
      return elem;
    }

    case "sistema": {
      const elem = doc.createElement("div");
      elem.className = "calvino-voce-sistema";
      elem.textContent = voce.testo;
      return elem;
    }

    case "successo": {
      const elem = doc.createElement("div");
      elem.className = "calvino-voce-successo";
      elem.textContent = voce.testo;
      return elem;
    }

    case "erroreTesto": {
      const elem = doc.createElement("div");
      elem.className = "calvino-voce-errore-testo";
      elem.setAttribute("role", "alert");

      const titolo = doc.createElement("div");
      titolo.className = "calvino-errore-titolo";
      titolo.textContent = `✖ ${voce.titolo}`;
      elem.appendChild(titolo);

      if (voce.dettaglio) {
        const dettaglio = doc.createElement("div");
        dettaglio.className = "calvino-errore-dettaglio";
        dettaglio.textContent = voce.dettaglio;
        elem.appendChild(dettaglio);
      }

      if (voce.suggerimento) {
        const sugg = doc.createElement("div");
        sugg.className = "calvino-errore-suggerimento";
        sugg.textContent = `Suggerimento: ${voce.suggerimento}`;
        elem.appendChild(sugg);
      }

      return elem;
    }

    case "diagnostica":
      return creaElementoDiagnostica(voce.diagnostica, doc);

    case "catalogoEsempi":
      return creaElementoCatalogoEsempi(
        voce.categoriaFiltro,
        voce.esempi,
        doc,
        suAvviaEsempio,
      );
  }
}

export interface OpzioniVistaDom {
  readonly focusAutomatico?: boolean;
  readonly suSalvaImmagine?: () => void;
  readonly suSalvaImmagineMondo?: () => void;
}

export interface VistaDomConsole {
  readonly areaTela: HTMLElement;
  readonly areaMondo: HTMLElement;
  aggiorna(stato: StatoConsoleWeb): void;
  distruggi(): void;
}

export function creaVistaDomConsole(
  contenitore: HTMLElement,
  controllore: ControlloreConsoleWeb,
  opzioni: OpzioniVistaDom = {},
): VistaDomConsole {
  const doc = contenitore.ownerDocument;
  const win = doc.defaultView;

  contenitore.textContent = "";

  const radice = doc.createElement("section");
  radice.className = "calvino-console";
  radice.setAttribute("aria-label", "Console interattiva di Calvino");

  const overlayTrascinamento = doc.createElement("div");
  overlayTrascinamento.className = "calvino-overlay-trascinamento";
  overlayTrascinamento.setAttribute("aria-hidden", "true");
  overlayTrascinamento.textContent = "Rilascia qui il file .calvino per caricarlo";

  const trascrizione = doc.createElement("div");
  trascrizione.className = "calvino-trascrizione";
  trascrizione.setAttribute("role", "log");
  trascrizione.setAttribute("aria-live", "polite");
  trascrizione.setAttribute("aria-label", "Trascrizione della console Calvino");

  const areaPrompt = doc.createElement("div");
  areaPrompt.className = "calvino-area-prompt";

  const etichettaPrompt = doc.createElement("span");
  etichettaPrompt.className = "calvino-prompt-principale";
  etichettaPrompt.textContent = PROMPT_PRINCIPALE;

  const campoInput = doc.createElement("textarea");
  campoInput.className = "calvino-campo-input";
  campoInput.rows = 1;
  campoInput.spellcheck = false;
  campoInput.autocomplete = "off";
  campoInput.setAttribute("autocorrect", "off");
  campoInput.setAttribute("autocapitalize", "off");
  campoInput.setAttribute("aria-label", "Inserisci codice Calvino o un comando con barra iniziale");
  campoInput.placeholder = "Scrivi codice Calvino o /aiuto";

  areaPrompt.appendChild(etichettaPrompt);
  areaPrompt.appendChild(campoInput);

  const barraTerminata = doc.createElement("div");
  barraTerminata.className = "calvino-barra-terminata calvino-barra-terminata--nascosta";
  const testoTerminata = doc.createElement("span");
  testoTerminata.className = "calvino-testo-terminata";
  testoTerminata.textContent = "Sessione terminata.";
  const pulsanteRiavvia = doc.createElement("button");
  pulsanteRiavvia.type = "button";
  pulsanteRiavvia.className = "calvino-pulsante-riavvia";
  pulsanteRiavvia.textContent = "Nuova sessione";
  barraTerminata.appendChild(testoTerminata);
  barraTerminata.appendChild(pulsanteRiavvia);

  const barraSuggerimenti = doc.createElement("footer");
  barraSuggerimenti.className = "calvino-barra-suggerimenti";
  const statoFile = doc.createElement("span");
  statoFile.className = "calvino-stato-file";
  statoFile.textContent = "Trascina un file .calvino oppure usa i comandi /";

  const azioniRapide = doc.createElement("div");
  azioniRapide.className = "calvino-azioni-rapide";

  const btnEsempi = doc.createElement("button");
  btnEsempi.type = "button";
  btnEsempi.className = "calvino-azione-rapida";
  btnEsempi.textContent = "Esempi (/esempi)";
  btnEsempi.setAttribute("aria-label", "Mostra il catalogo degli esempi pronti");

  const btnCarica = doc.createElement("button");
  btnCarica.type = "button";
  btnCarica.className = "calvino-azione-rapida";
  btnCarica.textContent = "Carica (/carica)";
  btnCarica.setAttribute("aria-label", "Carica un file .calvino dal disco");

  const btnSalva = doc.createElement("button");
  btnSalva.type = "button";
  btnSalva.className = "calvino-azione-rapida";
  btnSalva.textContent = "Salva (/salva)";
  btnSalva.setAttribute("aria-label", "Salva il programma .calvino sul disco");

  const btnAiuto = doc.createElement("button");
  btnAiuto.type = "button";
  btnAiuto.className = "calvino-azione-rapida";
  btnAiuto.textContent = "Aiuto (/aiuto)";
  btnAiuto.setAttribute("aria-label", "Mostra l'elenco dei comandi disponibili");

  azioniRapide.appendChild(btnEsempi);
  azioniRapide.appendChild(btnCarica);
  azioniRapide.appendChild(btnSalva);
  azioniRapide.appendChild(btnAiuto);
  barraSuggerimenti.appendChild(statoFile);
  barraSuggerimenti.appendChild(azioniRapide);

  const corpo = doc.createElement("div");
  corpo.className = "calvino-corpo";

  const colonnaConsole = doc.createElement("div");
  colonnaConsole.className = "calvino-colonna-console";

  const barraTab = doc.createElement("div");
  barraTab.className = "calvino-barra-tab calvino-barra-tab--nascosta";
  barraTab.setAttribute("role", "tablist");
  barraTab.setAttribute("aria-label", "Viste della console");

  const btnTabConsole = doc.createElement("button");
  btnTabConsole.type = "button";
  btnTabConsole.className = "calvino-tab calvino-tab--attivo";
  btnTabConsole.setAttribute("role", "tab");
  btnTabConsole.setAttribute("aria-selected", "true");
  btnTabConsole.dataset.tabConsole = "console";
  const etichettaTabConsole = doc.createElement("span");
  etichettaTabConsole.className = "calvino-tab-etichetta";
  etichettaTabConsole.textContent = "Console";
  const indicatoreNovitaConsole = doc.createElement("span");
  indicatoreNovitaConsole.className = "calvino-tab-indicatore calvino-tab-indicatore--novita";
  indicatoreNovitaConsole.setAttribute("aria-hidden", "true");
  btnTabConsole.appendChild(etichettaTabConsole);
  btnTabConsole.appendChild(indicatoreNovitaConsole);

  const btnTabCodice = doc.createElement("button");
  btnTabCodice.type = "button";
  btnTabCodice.className = "calvino-tab";
  btnTabCodice.setAttribute("role", "tab");
  btnTabCodice.setAttribute("aria-selected", "false");
  btnTabCodice.dataset.tabConsole = "codice";
  const etichettaTabCodice = doc.createElement("span");
  etichettaTabCodice.className = "calvino-tab-etichetta";
  etichettaTabCodice.textContent = "Codice";
  const nomeFileTab = doc.createElement("span");
  nomeFileTab.className = "calvino-tab-nome-file";
  const indicatoreModificaTab = doc.createElement("span");
  indicatoreModificaTab.className = "calvino-tab-indicatore calvino-tab-indicatore--modifica";
  indicatoreModificaTab.setAttribute("aria-hidden", "true");
  btnTabCodice.appendChild(etichettaTabCodice);
  btnTabCodice.appendChild(nomeFileTab);
  btnTabCodice.appendChild(indicatoreModificaTab);

  barraTab.appendChild(btnTabConsole);
  barraTab.appendChild(btnTabCodice);

  const pannelloConsole = doc.createElement("div");
  pannelloConsole.className = "calvino-pannello-tab calvino-pannello-console";
  pannelloConsole.setAttribute("role", "tabpanel");
  pannelloConsole.dataset.pannelloTab = "console";

  const pannelloTela = creaPannelloTela({
    doc,
    suPausa: () => controllore.fermaAnimazioneGrafica(),
    suRiprendi: () => controllore.riprendiAnimazioneGrafica(),
    suSalvaImmagine: () => opzioni.suSalvaImmagine?.(),
    suChiudi: () => controllore.chiudiTelaGrafica(),
    suEventoTastiera: (ev) => controllore.notificaEventoGrafico(ev),
  });

  const pannelloMondo = creaPannelloMondo({
    doc,
    suAvvia: () => controllore.riprendiSimulazioneAgenti(),
    suPausa: () => controllore.fermaSimulazioneAgenti(),
    suPassoSingolo: () => controllore.eseguiPassoSingoloAgenti(),
    suSalvaImmagine: () => opzioni.suSalvaImmagineMondo?.(),
    suChiudi: () => controllore.chiudiMondoAgenti(),
  });

  type IdTabConsole = "console" | "codice";
  let tabAttivo: IdTabConsole = "console";
  let ultimaVersioneCaricamentoFile = 0;
  let ultimaTrascrizione: readonly VoceTrascrizione[] | null = null;
  let haNovitaConsole = false;

  const portaInFondo = (): void => {
    trascrizione.scrollTop = trascrizione.scrollHeight;
  };

  const aggiornaIndicatoreConsole = (): void => {
    indicatoreNovitaConsole.classList.toggle(
      "calvino-tab-indicatore--visibile",
      haNovitaConsole && tabAttivo === "codice",
    );
  };

  const impostaTabAttivo = (tab: IdTabConsole, portaFocus = false): void => {
    tabAttivo = tab;
    const suConsole = tab === "console";

    btnTabConsole.classList.toggle("calvino-tab--attivo", suConsole);
    btnTabConsole.setAttribute("aria-selected", suConsole ? "true" : "false");

    btnTabCodice.classList.toggle("calvino-tab--attivo", !suConsole);
    btnTabCodice.setAttribute("aria-selected", !suConsole ? "true" : "false");

    pannelloConsole.classList.toggle("calvino-pannello-tab--nascosto", !suConsole);
    pannelloCodice.elemento.classList.toggle("calvino-pannello-tab--nascosto", suConsole);

    if (suConsole) {
      haNovitaConsole = false;
      portaInFondo();
      if (portaFocus && !campoInput.disabled) {
        campoInput.focus();
      }
    } else if (portaFocus) {
      pannelloCodice.focus();
    }

    aggiornaIndicatoreConsole();
  };

  const pannelloCodice = creaPannelloCodice({
    doc,
    suModificaSorgente: (sorgente) => {
      controllore.aggiornaSorgenteFileAttivo(sorgente);
    },
    suEsegui: () => {
      const esito = controllore.eseguiFileAttivo();
      if (!esito.successo) {
        pannelloCodice.mostraEsitoEsecuzione({
          tipo: "errore",
          errori: esito.errori,
        });
        return;
      }

      if (esito.haPannelloVisivo) {
        pannelloCodice.mostraEsitoEsecuzione({
          tipo: "successo",
          stampe: esito.stampe,
        });
      } else {
        pannelloCodice.mostraEsitoEsecuzione(null);
        impostaTabAttivo("console", true);
      }
    },
    suSalva: () => {
      void controllore.avviaSalvataggioInterattivo();
    },
    suRipristina: () => {
      controllore.ripristinaSorgenteFileAttivo();
      pannelloCodice.mostraEsitoEsecuzione(null);
    },
    suApriConsole: () => {
      impostaTabAttivo("console", true);
    },
  });

  pannelloConsole.appendChild(trascrizione);
  pannelloConsole.appendChild(areaPrompt);
  pannelloConsole.appendChild(barraTerminata);

  colonnaConsole.appendChild(barraTab);
  colonnaConsole.appendChild(pannelloConsole);
  colonnaConsole.appendChild(pannelloCodice.elemento);

  corpo.appendChild(pannelloTela.elemento);
  corpo.appendChild(pannelloMondo.elemento);
  corpo.appendChild(colonnaConsole);

  radice.appendChild(overlayTrascinamento);
  radice.appendChild(corpo);
  radice.appendChild(barraSuggerimenti);
  contenitore.appendChild(radice);

  const ridimensionaCampo = (): void => {
    campoInput.style.height = "auto";
    const righe = Math.max(1, campoInput.value.split("\n").length);
    campoInput.rows = Math.min(12, righe);
    if (campoInput.scrollHeight > 0) {
      campoInput.style.height = `${Math.min(campoInput.scrollHeight, 260)}px`;
    }
  };

  let contatoreTrascinamento = 0;

  const suInput = (): void => {
    ridimensionaCampo();
  };

  const suKeyDown = (evento: KeyboardEvent): void => {
    if (evento.isComposing) {
      return;
    }

    if (evento.key === "Enter" && !evento.shiftKey) {
      evento.preventDefault();
      const testo = campoInput.value;
      campoInput.value = "";
      ridimensionaCampo();
      void controllore.inviaTesto(testo);
      return;
    }

    if (evento.key === "ArrowUp" && cursoreSuPrimaRiga(campoInput)) {
      const precedente = controllore.cronologiaPrecedente(campoInput.value);
      if (precedente !== null) {
        evento.preventDefault();
        campoInput.value = precedente;
        ridimensionaCampo();
        campoInput.setSelectionRange(precedente.length, precedente.length);
      }
      return;
    }

    if (evento.key === "ArrowDown" && cursoreSuUltimaRiga(campoInput)) {
      const successiva = controllore.cronologiaSuccessiva();
      if (successiva !== null) {
        evento.preventDefault();
        campoInput.value = successiva;
        ridimensionaCampo();
        campoInput.setSelectionRange(successiva.length, successiva.length);
      }
      return;
    }

    if (evento.key === "Escape") {
      evento.preventDefault();
      campoInput.value = "";
      ridimensionaCampo();
      controllore.annullaInputCorrente();
      return;
    }

    if (evento.ctrlKey && !evento.metaKey && !evento.altKey) {
      const tasto = evento.key.toLowerCase();
      if (tasto === "c") {
        const selezione = win?.getSelection()?.toString() ?? "";
        if (selezione.length === 0) {
          evento.preventDefault();
          campoInput.value = "";
          ridimensionaCampo();
          controllore.annullaInputCorrente();
        }
        return;
      }

      if (tasto === "l") {
        evento.preventDefault();
        controllore.pulisciTrascrizione();
      }
    }
  };

  const suClickTrascrizione = (): void => {
    const selezione = win?.getSelection()?.toString() ?? "";
    if (selezione.length === 0 && !campoInput.disabled) {
      campoInput.focus();
    }
  };

  const suClickRiavvia = (): void => {
    controllore.riavviaSessione();
    campoInput.value = "";
    ridimensionaCampo();
    campoInput.focus();
  };

  const suAvviaEsempio = (id: string): void => {
    void controllore.inviaTesto(`/esempio ${id}`).then(() => {
      if (tabAttivo === "console" && !campoInput.disabled) {
        campoInput.focus();
      } else if (tabAttivo === "codice") {
        pannelloCodice.focus();
      }
    });
  };

  const suClickTabConsole = (): void => {
    impostaTabAttivo("console", true);
  };

  const suClickTabCodice = (): void => {
    impostaTabAttivo("codice", true);
  };

  const suKeyDownBarraTab = (evento: KeyboardEvent): void => {
    if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
      evento.preventDefault();
      if (tabAttivo === "console") {
        btnTabCodice.focus();
        impostaTabAttivo("codice", false);
      } else {
        btnTabConsole.focus();
        impostaTabAttivo("console", false);
      }
    }
  };

  const suClickEsempi = (): void => {
    impostaTabAttivo("console", false);
    void controllore.inviaTesto("/esempi").then(() => {
      if (!campoInput.disabled) campoInput.focus();
    });
  };

  const suClickCarica = (): void => {
    void controllore.avviaCaricamentoInterattivo().then(() => {
      if (tabAttivo === "console" && !campoInput.disabled) {
        campoInput.focus();
      }
    });
  };

  const suClickSalva = (): void => {
    void controllore.avviaSalvataggioInterattivo().then(() => {
      if (tabAttivo === "console" && !campoInput.disabled) {
        campoInput.focus();
      }
    });
  };

  const suClickAiuto = (): void => {
    impostaTabAttivo("console", false);
    void controllore.inviaTesto("/aiuto").then(() => {
      if (!campoInput.disabled) campoInput.focus();
    });
  };

  const suDragEnter = (evento: DragEvent): void => {
    evento.preventDefault();
    contatoreTrascinamento += 1;
    radice.classList.add("calvino-console--trascinamento");
  };

  const suDragOver = (evento: DragEvent): void => {
    evento.preventDefault();
    if (evento.dataTransfer) {
      evento.dataTransfer.dropEffect = "copy";
    }
  };

  const suDragLeave = (evento: DragEvent): void => {
    evento.preventDefault();
    contatoreTrascinamento = Math.max(0, contatoreTrascinamento - 1);
    if (contatoreTrascinamento === 0) {
      radice.classList.remove("calvino-console--trascinamento");
    }
  };

  const suDrop = (evento: DragEvent): void => {
    evento.preventDefault();
    contatoreTrascinamento = 0;
    radice.classList.remove("calvino-console--trascinamento");

    const file = evento.dataTransfer?.files?.[0];
    if (!file) {
      return;
    }

    void leggiFileBrowser(file).then((esito) => {
      if (esito.stato === "selezionato") {
        controllore.caricaFileDaOggetto(esito.nome, esito.sorgente);
      } else if (esito.stato === "errore") {
        controllore.segnalaErrore(esito.messaggio, esito.suggerimento);
      }
      if (tabAttivo === "console" && !campoInput.disabled) {
        campoInput.focus();
      } else if (tabAttivo === "codice") {
        pannelloCodice.focus();
      }
    });
  };

  campoInput.addEventListener("input", suInput);
  campoInput.addEventListener("keydown", suKeyDown);
  trascrizione.addEventListener("click", suClickTrascrizione);
  pulsanteRiavvia.addEventListener("click", suClickRiavvia);
  btnTabConsole.addEventListener("click", suClickTabConsole);
  btnTabCodice.addEventListener("click", suClickTabCodice);
  barraTab.addEventListener("keydown", suKeyDownBarraTab);
  btnEsempi.addEventListener("click", suClickEsempi);
  btnCarica.addEventListener("click", suClickCarica);
  btnSalva.addEventListener("click", suClickSalva);
  btnAiuto.addEventListener("click", suClickAiuto);
  radice.addEventListener("dragenter", suDragEnter);
  radice.addEventListener("dragover", suDragOver);
  radice.addEventListener("dragleave", suDragLeave);
  radice.addEventListener("drop", suDrop);

  const aggiorna = (stato: StatoConsoleWeb): void => {
    const trascrizioneCambiata = stato.trascrizione !== ultimaTrascrizione;
    if (trascrizioneCambiata) {
      if (
        ultimaTrascrizione !== null &&
        stato.trascrizione.length > ultimaTrascrizione.length &&
        tabAttivo === "codice"
      ) {
        haNovitaConsole = true;
      }
      ultimaTrascrizione = stato.trascrizione;
      trascrizione.textContent = "";
      const frammento = doc.createDocumentFragment();
      for (const voce of stato.trascrizione) {
        frammento.appendChild(creaElementoVoce(voce, doc, suAvviaEsempio));
      }
      trascrizione.appendChild(frammento);
    }

    const terminata = stato.statoVita === "terminata";
    campoInput.disabled = terminata;
    areaPrompt.classList.toggle("calvino-area-prompt--nascosta", terminata);
    barraTerminata.classList.toggle("calvino-barra-terminata--nascosta", !terminata);

    etichettaPrompt.className = stato.inContinuazione
      ? "calvino-prompt-continuazione"
      : "calvino-prompt-principale";
    etichettaPrompt.textContent = stato.inContinuazione
      ? PROMPT_CONTINUAZIONE
      : PROMPT_PRINCIPALE;
    campoInput.placeholder = stato.inContinuazione
      ? "Continua il blocco oppure premi Ctrl+C o Esc per annullare"
      : "Scrivi codice Calvino o /aiuto";

    if (stato.fileAttivo) {
      statoFile.textContent = `File attivo: ${stato.fileAttivo.nome}`;
      statoFile.classList.add("calvino-stato-file--attivo");
    } else {
      statoFile.textContent = "Trascina un file .calvino oppure usa i comandi /";
      statoFile.classList.remove("calvino-stato-file--attivo");
    }

    btnEsempi.disabled = terminata;
    btnCarica.disabled = terminata;
    btnSalva.disabled = terminata;
    btnAiuto.disabled = terminata;

    const nuovoFileCaricato =
      stato.fileAttivo !== null &&
      stato.versioneCaricamentoFile !== ultimaVersioneCaricamentoFile;
    ultimaVersioneCaricamentoFile = stato.versioneCaricamentoFile;

    const mostraTab = stato.fileAttivo !== null && !terminata;
    barraTab.classList.toggle("calvino-barra-tab--nascosta", !mostraTab);
    nomeFileTab.textContent = stato.fileAttivo?.nome ?? "";
    indicatoreModificaTab.classList.toggle(
      "calvino-tab-indicatore--visibile",
      Boolean(stato.fileAttivo?.modificato),
    );

    pannelloCodice.aggiorna({
      fileAttivo: stato.fileAttivo,
      disabilitato: terminata,
      forzaSincroniaTesto: nuovoFileCaricato,
    });

    if (!mostraTab && tabAttivo !== "console") {
      impostaTabAttivo("console", false);
    } else if (nuovoFileCaricato) {
      haNovitaConsole = stato.trascrizione.length > 1;
      impostaTabAttivo("codice", false);
    } else {
      aggiornaIndicatoreConsole();
    }

    radice.classList.toggle(
      "calvino-console--con-tela",
      stato.pannelloTela.visibile || stato.pannelloMondo.visibile,
    );
    pannelloTela.aggiorna(stato.pannelloTela);
    pannelloMondo.aggiorna(stato.pannelloMondo);

    if (trascrizioneCambiata && tabAttivo === "console") {
      portaInFondo();
    }
  };

  aggiorna(controllore.ottieniStato());

  if (opzioni.focusAutomatico !== false) {
    campoInput.focus();
  }

  return {
    areaTela: pannelloTela.areaTela,
    areaMondo: pannelloMondo.areaMondo,
    aggiorna,
    distruggi(): void {
      campoInput.removeEventListener("input", suInput);
      campoInput.removeEventListener("keydown", suKeyDown);
      trascrizione.removeEventListener("click", suClickTrascrizione);
      pulsanteRiavvia.removeEventListener("click", suClickRiavvia);
      btnTabConsole.removeEventListener("click", suClickTabConsole);
      btnTabCodice.removeEventListener("click", suClickTabCodice);
      barraTab.removeEventListener("keydown", suKeyDownBarraTab);
      btnEsempi.removeEventListener("click", suClickEsempi);
      btnCarica.removeEventListener("click", suClickCarica);
      btnSalva.removeEventListener("click", suClickSalva);
      btnAiuto.removeEventListener("click", suClickAiuto);
      radice.removeEventListener("dragenter", suDragEnter);
      radice.removeEventListener("dragover", suDragOver);
      radice.removeEventListener("dragleave", suDragLeave);
      radice.removeEventListener("drop", suDrop);
      pannelloCodice.distruggi();
      pannelloTela.distruggi();
      pannelloMondo.distruggi();
      radice.remove();
    },
  };
}
