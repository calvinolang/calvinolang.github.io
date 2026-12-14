// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import {
  CATALOGO_ESEMPI,
  creaDriverAgentiRegistratore,
  creaDriverGraficoRegistratore,
} from "@calvino/nucleo";
import {
  montaConsoleWeb,
  renderizzaCodiceEvidenziato,
  tokenizzaCalvino,
  type AdattatoreFile,
  type EsitoSelezioneFile,
} from "../src/index.js";

async function attendiMicrotask(): Promise<void> {
  await new Promise((r) => setTimeout(r, 0));
}

describe("Evidenziatore sintassi Calvino (packages/web)", () => {
  it("ricostruisce esattamente il sorgente originale per tutti i 18 esempi e casi limite", () => {
    for (const esempio of CATALOGO_ESEMPI) {
      const segmenti = tokenizzaCalvino(esempio.sorgente);
      const ricostruito = segmenti.map((s) => s.testo).join("");
      expect(ricostruito, `Round-trip fallito su ${esempio.id}`).toBe(esempio.sorgente);
    }

    const casiLimite = [
      "",
      "   \n\t\n",
      "// commento senza a capo",
      "/* commento blocco non chiuso",
      '"stringa non chiusa',
      "`ciao ${nome + (1 + 2)}!`",
      'costante città = "Torino" // accenti: è é à ò ù',
    ];
    for (const caso of casiLimite) {
      expect(tokenizzaCalvino(caso).map((s) => s.testo).join("")).toBe(caso);
    }
  });

  it("evidenzia correttamente parole chiave, tipi, librerie, funzioni, stringhe, numeri e commenti", () => {
    const sorgente = [
      "// Commento di prova",
      "funzione calcola(x: numero): booleano {",
      '  costante messaggio = `Valore: ${x + 1}`',
      "  se (x > 0 e non falso) {",
      "    Grafica.cerchio(x, 10.5, 20)",
      "    stampa(messaggio)",
      "    ritorna vero",
      "  }",
      "  ritorna falso",
      "}",
    ].join("\n");

    const segmenti = tokenizzaCalvino(sorgente);
    const haToken = (tipo: string, testo: string): boolean =>
      segmenti.some((s) => s.tipo === tipo && s.testo === testo);

    expect(haToken("commento", "// Commento di prova")).toBe(true);
    expect(haToken("dichiarazione", "funzione")).toBe(true);
    expect(haToken("dichiarazione", "costante")).toBe(true);
    expect(haToken("tipo", "numero")).toBe(true);
    expect(haToken("tipo", "booleano")).toBe(true);
    expect(haToken("controllo", "se")).toBe(true);
    expect(haToken("controllo", "ritorna")).toBe(true);
    expect(haToken("operatoreLogico", "e")).toBe(true);
    expect(haToken("operatoreLogico", "non")).toBe(true);
    expect(haToken("costanteLinguaggio", "vero")).toBe(true);
    expect(haToken("costanteLinguaggio", "falso")).toBe(true);
    expect(haToken("libreria", "Grafica")).toBe(true);
    expect(haToken("funzione", "calcola")).toBe(true);
    expect(haToken("funzione", "cerchio")).toBe(true);
    expect(haToken("funzioneGlobale", "stampa")).toBe(true);
    expect(haToken("numero", "10.5")).toBe(true);
    expect(haToken("interpolazione", "${")).toBe(true);
    expect(haToken("interpolazione", "}")).toBe(true);

    // Le proprietà dopo il punto non vengono marcate erroneamente come parole chiave
    const segProp = tokenizzaCalvino("oggetto.tipo + oggetto.se");
    expect(segProp.some((s) => s.tipo === "dichiarazione")).toBe(false);
    expect(segProp.some((s) => s.tipo === "controllo")).toBe(false);
  });

  it("rende il codice evidenziato nel DOM in modo sicuro contro XSS", () => {
    const contenitore = document.createElement("code");
    renderizzaCodiceEvidenziato(
      'stampa("<script>alert(1)</script>")\n',
      contenitore,
      document,
    );

    expect(contenitore.querySelector("script")).toBeNull();
    expect(contenitore.textContent).toContain("<script>alert(1)</script>");
    expect(
      contenitore.querySelector(".calvino-tok-funzioneGlobale")?.textContent,
    ).toBe("stampa");
    expect(contenitore.querySelector(".calvino-tok-stringa")?.textContent).toBe(
      '"<script>alert(1)</script>"',
    );
  });
});

describe("Tab dedicato Codice sorgente editabile nella Console Web", () => {
  afterEach(() => {
    document.body.textContent = "";
  });

  it("nasconde la barra dei tab inizialmente e apre il tab Codice evidenziato al caricamento di un esempio o file", async () => {
    const salvati: Array<{ nome: string; contenuto: string }> = [];
    const adattatore: AdattatoreFile = {
      async selezionaFile(): Promise<EsitoSelezioneFile> {
        return {
          stato: "selezionato",
          nome: "prova.calvino",
          sorgente: 'costante saluto = "Ciao"\nstampa(saluto)\n',
        };
      },
      async salvaFile(nome, contenuto) {
        salvati.push({ nome, contenuto });
      },
    };

    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);
    const istanza = montaConsoleWeb(contenitore, {
      adattatoreFile: adattatore,
      driverGrafico: creaDriverGraficoRegistratore(),
      driverAgenti: creaDriverAgentiRegistratore(),
    });

    const barraTab = contenitore.querySelector(".calvino-barra-tab") as HTMLElement;
    const pannelloConsole = contenitore.querySelector(
      '[data-pannello-tab="console"]',
    ) as HTMLElement;
    const pannelloCodice = contenitore.querySelector(
      '[data-pannello-tab="codice"]',
    ) as HTMLElement;
    const tabConsole = contenitore.querySelector(
      'button[data-tab-console="console"]',
    ) as HTMLButtonElement;
    const tabCodice = contenitore.querySelector(
      'button[data-tab-console="codice"]',
    ) as HTMLButtonElement;

    // Stato iniziale: nessun file caricato -> barra tab nascosta, console attiva
    expect(barraTab.classList.contains("calvino-barra-tab--nascosta")).toBe(true);
    expect(pannelloConsole.classList.contains("calvino-pannello-tab--nascosto")).toBe(false);
    expect(pannelloCodice.classList.contains("calvino-pannello-tab--nascosto")).toBe(true);

    // Caricamento di un esempio -> barra tab visibile e tab Codice attivo con evidenziazione
    await istanza.controllore.inviaTesto("/esempio fibonacci");
    expect(barraTab.classList.contains("calvino-barra-tab--nascosta")).toBe(false);
    expect(tabCodice.getAttribute("aria-selected")).toBe("true");
    expect(tabConsole.getAttribute("aria-selected")).toBe("false");
    expect(pannelloCodice.classList.contains("calvino-pannello-tab--nascosto")).toBe(false);
    expect(pannelloConsole.classList.contains("calvino-pannello-tab--nascosto")).toBe(true);

    const editorTextarea = contenitore.querySelector(
      ".calvino-editor-textarea",
    ) as HTMLTextAreaElement;
    expect(editorTextarea.value).toContain("funzione fibonacci");
    expect(
      contenitore.querySelectorAll(".calvino-editor-codice .calvino-tok-dichiarazione").length,
    ).toBeGreaterThan(0);
    expect(
      contenitore.querySelectorAll(".calvino-editor-codice .calvino-tok-controllo").length,
    ).toBeGreaterThan(0);

    // Modifica del codice nel tab Codice -> badge Modificato, Ripristina visibile e /salva salva le modifiche
    editorTextarea.value = 'costante n = 7\nstampa("Risultato:", n * 6)\n';
    editorTextarea.dispatchEvent(new Event("input", { bubbles: true }));

    expect(istanza.controllore.ottieniStato().fileAttivo?.modificato).toBe(true);
    const badgeMod = contenitore.querySelector(".calvino-badge-modificato") as HTMLElement;
    expect(badgeMod.classList.contains("calvino-badge-modificato--nascosto")).toBe(false);

    // Esecuzione del codice modificato (testuale) -> esegue e passa al tab Console con il nuovo output
    const btnEsegui = contenitore.querySelector(
      'button[data-azione-codice="esegui"]',
    ) as HTMLButtonElement;
    btnEsegui.click();
    expect(tabConsole.getAttribute("aria-selected")).toBe("true");
    expect(contenitore.querySelector(".calvino-trascrizione")?.textContent).toContain(
      "Risultato: 42",
    );

    // Salva il codice modificato
    await istanza.controllore.inviaTesto("/salva");
    expect(salvati).toHaveLength(1);
    expect(salvati[0].contenuto).toBe('costante n = 7\nstampa("Risultato:", n * 6)\n');

    // Torna al tab Codice e ripristina il sorgente originale
    tabCodice.click();
    expect(tabCodice.getAttribute("aria-selected")).toBe("true");
    const btnRipristina = contenitore.querySelector(
      'button[data-azione-codice="ripristina"]',
    ) as HTMLButtonElement;
    btnRipristina.click();
    expect(editorTextarea.value).toContain("funzione fibonacci");
    expect(istanza.controllore.ottieniStato().fileAttivo?.modificato).toBe(false);

    // Caricamento di un file dal selettore -> mostra il nuovo sorgente nel tab Codice
    await istanza.controllore.inviaTesto("/carica");
    expect(tabCodice.getAttribute("aria-selected")).toBe("true");
    expect(editorTextarea.value).toContain('costante saluto = "Ciao"');
    expect(contenitore.querySelector(".calvino-nome-codice")?.textContent).toBe("prova.calvino");

    // /azzera rimuove il file attivo e nasconde di nuovo la barra tab
    await istanza.controllore.inviaTesto("/azzera");
    expect(barraTab.classList.contains("calvino-barra-tab--nascosta")).toBe(true);
    expect(tabConsole.getAttribute("aria-selected")).toBe("true");

    istanza.distruggi();
  });

  it("mantiene il tab Codice aperto accanto alla Tela grafica durante Esegui e mostra diagnostiche inline su errore", async () => {
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);
    const istanza = montaConsoleWeb(contenitore, {
      driverGrafico: creaDriverGraficoRegistratore(),
      driverAgenti: creaDriverAgentiRegistratore(),
      adattatoreFile: {
        async selezionaFile() {
          return { stato: "annullato" };
        },
        async salvaFile() {},
      },
    });

    await istanza.controllore.inviaTesto("/esempio spirale_logaritmica");
    const tabCodice = contenitore.querySelector(
      'button[data-tab-console="codice"]',
    ) as HTMLButtonElement;
    const editorTextarea = contenitore.querySelector(
      ".calvino-editor-textarea",
    ) as HTMLTextAreaElement;
    const btnEsegui = contenitore.querySelector(
      'button[data-azione-codice="esegui"]',
    ) as HTMLButtonElement;
    const barraEsito = contenitore.querySelector(".calvino-codice-esito") as HTMLElement;

    expect(tabCodice.getAttribute("aria-selected")).toBe("true");
    expect(istanza.controllore.ottieniStato().pannelloTela.visibile).toBe(true);

    // Modifica valida su programma grafico ed esecuzione con Ctrl+Invio -> resta su Codice accanto alla Tela
    editorTextarea.value =
      'Grafica.creaTela(300, 300)\nGrafica.sfondo("blu")\nstampa("ok")\n';
    editorTextarea.dispatchEvent(new Event("input", { bubbles: true }));
    editorTextarea.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );

    expect(tabCodice.getAttribute("aria-selected")).toBe("true");
    expect(barraEsito.classList.contains("calvino-codice-esito--successo")).toBe(true);
    expect(barraEsito.textContent).toContain("Eseguito correttamente");

    // Introduzione errore di tipo -> resta su Codice e mostra la diagnostica inline
    editorTextarea.value = 'costante x: numero = "sbagliato"\n';
    editorTextarea.dispatchEvent(new Event("input", { bubbles: true }));
    btnEsegui.click();

    expect(tabCodice.getAttribute("aria-selected")).toBe("true");
    expect(barraEsito.classList.contains("calvino-codice-esito--errore")).toBe(true);
    expect(barraEsito.textContent).toContain("Errore di tipo");
    expect(barraEsito.textContent).toContain("Suggerimento:");

    // Tasto Tab inserisce due spazi nell'editor
    editorTextarea.value = "se (vero) {\n}";
    editorTextarea.setSelectionRange(12, 12);
    editorTextarea.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }),
    );
    expect(editorTextarea.value).toBe("se (vero) {\n  }");

    // Click su Esempi (/esempi) nella barra inferiore riporta al tab Console
    const btnEsempi = Array.from(
      contenitore.querySelectorAll(".calvino-azione-rapida"),
    ).find((b) => b.textContent === "Esempi (/esempi)") as HTMLButtonElement;
    btnEsempi.click();
    await attendiMicrotask();
    const tabConsole = contenitore.querySelector(
      'button[data-tab-console="console"]',
    ) as HTMLButtonElement;
    expect(tabConsole.getAttribute("aria-selected")).toBe("true");

    istanza.distruggi();
  });
});
