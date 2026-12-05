// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  creaAdattatoreFileBrowser,
  leggiFileBrowser,
  montaConsoleWeb,
  type AdattatoreFile,
  type EsitoSelezioneFile,
} from "../src/index.js";

async function attendiMicrotask(): Promise<void> {
  await new Promise((r) => setTimeout(r, 0));
}

function inviaDaTastiera(campo: HTMLTextAreaElement, testo: string): void {
  campo.value = testo;
  campo.dispatchEvent(new Event("input", { bubbles: true }));
  campo.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
  );
}

describe("Vista DOM Console Web (happy-dom) — US1, US2, US3, US4", () => {
  afterEach(() => {
    document.body.textContent = "";
    vi.restoreAllMocks();
  });

  it("mostra intestazione italiana, prompt calvino ❯, continuazione ··· e nessun testo inglese", async () => {
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);

    const istanza = montaConsoleWeb(contenitore, {
      adattatoreFile: {
        async selezionaFile() {
          return { stato: "annullato" };
        },
        async salvaFile() {},
      },
    });

    const testoIniziale = contenitore.textContent ?? "";
    expect(testoIniziale).toContain("Console interattiva");
    expect(testoIniziale).toContain("calvino ❯ ");
    expect(testoIniziale).not.toMatch(/\b(Load|Save|Help|Clear|Reset|Exit|Error|Warning)\b/);

    const icona = contenitore.querySelector(
      ".calvino-intestazione img.calvino-intestazione-icona",
    ) as HTMLImageElement | null;
    expect(icona).not.toBeNull();
    expect(icona?.alt).toBe("Icona di Calvino");
    expect(icona?.getAttribute("src")).toBeTruthy();

    const campo = contenitore.querySelector("textarea") as HTMLTextAreaElement;
    expect(campo).not.toBeNull();

    // Espressione semplice
    inviaDaTastiera(campo, "2 + 3");
    await attendiMicrotask();
    expect(contenitore.textContent).toContain("↳");
    expect(contenitore.textContent).toContain("5");

    // Multiriga con passaggio a prompt ···
    inviaDaTastiera(campo, "funzione doppio(x: numero): numero {");
    await attendiMicrotask();
    expect(contenitore.querySelector(".calvino-area-prompt")?.textContent).toContain("···");

    // Shift+Enter NON invia
    campo.value = "  ritorna x * 2";
    const evShift = new KeyboardEvent("keydown", {
      key: "Enter",
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    campo.dispatchEvent(evShift);
    expect(evShift.defaultPrevented).toBe(false);

    // Chiusura blocco e valutazione
    inviaDaTastiera(campo, "  ritorna x * 2");
    await attendiMicrotask();
    inviaDaTastiera(campo, "}");
    await attendiMicrotask();
    inviaDaTastiera(campo, "doppio(9)");
    await attendiMicrotask();
    expect(contenitore.textContent).toContain("18");

    // Cronologia con ArrowUp / ArrowDown
    campo.value = "";
    campo.setSelectionRange(0, 0);
    campo.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }),
    );
    expect(campo.value).toBe("doppio(9)");

    // Esc annulla
    campo.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    await attendiMicrotask();
    expect(campo.value).toBe("");
    expect(contenitore.textContent).toContain("Riga annullata");

    istanza.distruggi();
  });

  it("rende testi con tag HTML e codice sorgente in errore come puro testo letterale (FR-006)", async () => {
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);

    const istanza = montaConsoleWeb(contenitore, {
      adattatoreFile: {
        async selezionaFile() {
          return { stato: "annullato" };
        },
        async salvaFile() {},
      },
    });

    const campo = contenitore.querySelector("textarea") as HTMLTextAreaElement;
    inviaDaTastiera(campo, 'stampa("<script>alert(1)</script><b>ciao</b>")');
    await attendiMicrotask();

    expect(contenitore.querySelector("script")).toBeNull();
    expect(contenitore.querySelector("b")).toBeNull();
    expect(contenitore.textContent).toContain("<script>alert(1)</script><b>ciao</b>");

    istanza.distruggi();
  });

  it("visualizza il pannello diagnostico in italiano identico alla CLI (US2)", async () => {
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);

    const istanza = montaConsoleWeb(contenitore, {
      adattatoreFile: {
        async selezionaFile() {
          return { stato: "annullato" };
        },
        async salvaFile() {},
      },
    });

    const campo = contenitore.querySelector("textarea") as HTMLTextAreaElement;
    inviaDaTastiera(campo, 'costante eta: numero = "ventidue"');
    await attendiMicrotask();

    const pannello = contenitore.querySelector(".calvino-pannello-diagnostica");
    expect(pannello).not.toBeNull();
    const testo = pannello?.textContent ?? "";
    expect(testo).toContain("✖ Errore di tipo in console (riga 1, colonna");
    expect(testo).toContain("1 │");
    expect(testo).toContain("^");
    expect(testo).toContain("Cosa è successo:");
    expect(testo).toContain("Suggerimento:");

    istanza.distruggi();
  });

  it("gestisce Ctrl+L, /esci con disattivazione prompt e pulsante Nuova sessione (US3)", async () => {
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);

    const istanza = montaConsoleWeb(contenitore, {
      adattatoreFile: {
        async selezionaFile() {
          return { stato: "annullato" };
        },
        async salvaFile() {},
      },
    });

    const campo = contenitore.querySelector("textarea") as HTMLTextAreaElement;
    inviaDaTastiera(campo, "costante v = 123");
    await attendiMicrotask();

    // Ctrl+L pulisce trascrizione
    campo.dispatchEvent(
      new KeyboardEvent("keydown", { key: "l", ctrlKey: true, bubbles: true, cancelable: true }),
    );
    await attendiMicrotask();
    expect(contenitore.querySelector(".calvino-trascrizione")?.children.length).toBe(0);

    // /esci mostra A presto! e pulsante Nuova sessione
    inviaDaTastiera(campo, "/esci");
    await attendiMicrotask();
    expect(campo.disabled).toBe(true);
    expect(contenitore.textContent).toContain("A presto!");
    expect(contenitore.textContent).toContain("Sessione terminata.");

    const btnRiavvia = contenitore.querySelector(".calvino-pulsante-riavvia") as HTMLButtonElement;
    expect(btnRiavvia.textContent).toBe("Nuova sessione");
    btnRiavvia.click();
    await attendiMicrotask();

    expect(campo.disabled).toBe(false);
    expect(contenitore.textContent).toContain("Console interattiva");

    istanza.distruggi();
  });

  it("supporta barra inferiore cliccabile e trascinamento file .calvino (US4)", async () => {
    const salvati: Array<{ nome: string; contenuto: string }> = [];
    const adattatore: AdattatoreFile = {
      async selezionaFile(): Promise<EsitoSelezioneFile> {
        return {
          stato: "selezionato",
          nome: "scelto.calvino",
          sorgente: 'stampa("dal selettore")\n',
        };
      },
      async salvaFile(nome, contenuto) {
        salvati.push({ nome, contenuto });
      },
    };

    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);
    const istanza = montaConsoleWeb(contenitore, { adattatoreFile: adattatore });

    const pulsanti = Array.from(
      contenitore.querySelectorAll(".calvino-azione-rapida"),
    ) as HTMLButtonElement[];
    expect(pulsanti.map((b) => b.textContent)).toEqual([
      "Esempi (/esempi)",
      "Carica (/carica)",
      "Salva (/salva)",
      "Aiuto (/aiuto)",
    ]);

    // Click su Carica
    pulsanti[1].click();
    await attendiMicrotask();
    expect(contenitore.querySelector(".calvino-stato-file")?.textContent).toBe(
      "File attivo: scelto.calvino",
    );

    // Click su Salva
    pulsanti[2].click();
    await attendiMicrotask();
    expect(salvati).toHaveLength(1);
    expect(salvati[0].nome).toBe("scelto.calvino");

    // Drag-and-drop file valido
    const radice = contenitore.querySelector(".calvino-console") as HTMLElement;
    const fileValido = new File(['stampa("trascinato")\n'], "trascinato.calvino", {
      type: "text/plain",
    });
    const evDrop = new Event("drop", { bubbles: true, cancelable: true }) as DragEvent;
    Object.defineProperty(evDrop, "dataTransfer", {
      value: { files: [fileValido] },
    });
    radice.dispatchEvent(evDrop);
    await new Promise((r) => setTimeout(r, 20));
    expect(contenitore.querySelector(".calvino-stato-file")?.textContent).toBe(
      "File attivo: trascinato.calvino",
    );

    // Drag-and-drop file binario rifiutato con errore in italiano
    const fileBinario = new File([new Uint8Array([0, 1, 2, 3])], "binario.bin");
    const evDropBin = new Event("drop", { bubbles: true, cancelable: true }) as DragEvent;
    Object.defineProperty(evDropBin, "dataTransfer", {
      value: { files: [fileBinario] },
    });
    radice.dispatchEvent(evDropBin);
    await new Promise((r) => setTimeout(r, 20));
    expect(contenitore.textContent).toContain("non sembra un file di testo UTF-8 leggibile");

    istanza.distruggi();
  });

  it("verifica l'adattatore fileBrowser per lettura UTF-8 e download Blob", async () => {
    const fileOk = new File(['costante città = "Bologna"\n'], "citta.calvino", {
      type: "text/plain",
    });
    const letto = await leggiFileBrowser(fileOk);
    expect(letto).toEqual({
      stato: "selezionato",
      nome: "citta.calvino",
      sorgente: 'costante città = "Bologna"\n',
    });

    const urlSpy = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:calvino-test");
    const revokeSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const adattatore = creaAdattatoreFileBrowser(document, window);

    await adattatore.salvaFile("test.calvino", "stampa(1)\n");
    expect(urlSpy).toHaveBeenCalledTimes(1);
    revokeSpy.mockRestore();
  });

  it("mostra il catalogo cliccabile con Esempi (/esempi), avvia esempi con un clic, gestisce transizione grafica -> agenti e /salva (Tappa 5)", async () => {
    const salvati: Array<{ nome: string; contenuto: string }> = [];
    const adattatore: AdattatoreFile = {
      async selezionaFile() {
        return { stato: "annullato" };
      },
      async salvaFile(nome, contenuto) {
        salvati.push({ nome, contenuto });
      },
    };

    const { creaDriverAgentiRegistratore, creaDriverGraficoRegistratore } =
      await import("@calvino/nucleo");

    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);
    const istanza = montaConsoleWeb(contenitore, {
      adattatoreFile: adattatore,
      driverGrafico: creaDriverGraficoRegistratore(),
      driverAgenti: creaDriverAgentiRegistratore(),
    });

    const btnEsempi = Array.from(
      contenitore.querySelectorAll(".calvino-azione-rapida"),
    ).find((b) => b.textContent === "Esempi (/esempi)") as HTMLButtonElement;
    expect(btnEsempi).toBeDefined();

    btnEsempi.click();
    await attendiMicrotask();

    const btnSpirale = contenitore.querySelector(
      'button[data-esempio-id="spirale_logaritmica"]',
    ) as HTMLButtonElement | null;
    expect(btnSpirale).not.toBeNull();

    // Avvio esempio grafico con un clic
    btnSpirale!.click();
    await attendiMicrotask();
    expect(contenitore.textContent).toContain("Riferimento: «La spirale»");
    expect(istanza.controllore.ottieniStato().pannelloTela.visibile).toBe(true);
    expect(istanza.controllore.ottieniStato().fileAttivo?.nome).toBe(
      "spirale_logaritmica.calvino",
    );

    // Salvataggio su disco dell'esempio caricato
    await istanza.controllore.inviaTesto("/salva");
    expect(salvati).toHaveLength(1);
    expect(salvati[0].nome).toBe("spirale_logaritmica.calvino");
    expect(salvati[0].contenuto).toContain("Grafica.creaTela");

    // Transizione pulita a un esempio ad agenti
    await istanza.controllore.inviaTesto("/esempio tutto_in_un_punto");
    expect(istanza.controllore.ottieniStato().pannelloTela.visibile).toBe(false);
    expect(istanza.controllore.ottieniStato().pannelloMondo.visibile).toBe(true);
    expect(contenitore.textContent).toContain("Raggio medio dal punto iniziale:");

    istanza.distruggi();
  });
});
