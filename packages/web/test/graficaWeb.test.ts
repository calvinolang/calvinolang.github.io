// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { creaDriverGraficoRegistratore } from "@calvino/nucleo";
import {
  montaConsoleWeb,
  type AdattatoreFile,
  type EsitoSelezioneFile,
} from "../src/index.js";

async function attendi(): Promise<void> {
  await new Promise((r) => setTimeout(r, 0));
}

describe("Console Web + Libreria Grafica (happy-dom) — US1, US2, US3, US5", () => {
  afterEach(() => {
    document.body.textContent = "";
    vi.restoreAllMocks();
  });

  it("mantiene il pannello tela nascosto su programmi non grafici e lo mostra su Grafica.creaTela (US1 / US5)", async () => {
    const driver = creaDriverGraficoRegistratore();
    const suSalvaImmagine = vi.fn();
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);

    const istanza = montaConsoleWeb(contenitore, {
      driverGrafico: driver,
      suSalvaImmagine,
      adattatoreFile: {
        async selezionaFile() {
          return { stato: "annullato" };
        },
        async salvaFile() {},
      },
    });

    const pannello = contenitore.querySelector(".calvino-pannello-tela") as HTMLElement;
    expect(pannello).not.toBeNull();
    expect(pannello.classList.contains("calvino-pannello-tela--nascosto")).toBe(true);

    // Codice non grafico: il pannello resta nascosto
    await istanza.controllore.inviaTesto("2 + 2");
    expect(pannello.classList.contains("calvino-pannello-tela--nascosto")).toBe(true);

    // Creazione tela e disegno conversazionale
    await istanza.controllore.inviaTesto("Grafica.creaTela(400, 300)");
    await istanza.controllore.inviaTesto('Grafica.sfondo("blu")');
    await istanza.controllore.inviaTesto("Grafica.cerchio(200, 150, 80)");

    expect(pannello.classList.contains("calvino-pannello-tela--nascosto")).toBe(false);
    expect(contenitore.querySelector(".calvino-titolo-tela")?.textContent).toBe("Tela 400 × 300");
    expect(driver.comandi.map((c) => c.tipo)).toEqual(["creaTela", "sfondo", "cerchio"]);

    // Click su Salva immagine
    const pulsanti = Array.from(
      contenitore.querySelectorAll(".calvino-pulsante-tela"),
    ) as HTMLButtonElement[];
    const btnSalvaImg = pulsanti.find((b) => b.textContent === "Salva immagine")!;
    btnSalvaImg.click();
    expect(suSalvaImmagine).toHaveBeenCalledTimes(1);

    // Click su Chiudi tela
    const btnChiudi = pulsanti.find((b) => b.textContent === "Chiudi tela")!;
    btnChiudi.click();
    expect(pannello.classList.contains("calvino-pannello-tela--nascosto")).toBe(true);

    istanza.distruggi();
  });

  it("gestisce animazione, pulsanti Pausa/Riprendi e isolamento tastiera tra prompt e tela (US2)", async () => {
    const driver = creaDriverGraficoRegistratore();
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);

    const istanza = montaConsoleWeb(contenitore, {
      driverGrafico: driver,
      adattatoreFile: {
        async selezionaFile() {
          return { stato: "annullato" };
        },
        async salvaFile() {},
      },
    });

    await istanza.controllore.inviaTesto(`
      variabile tasti = ""
      Grafica.creaTela(300, 200)
      Grafica.anima(() => {
        Grafica.sfondo("nero")
        Grafica.cerchio(100, 100, 20)
      })
      Grafica.suTastoPremuto((t) => {
        tasti = tasti + t
      })
    `);

    const btnPausa = Array.from(
      contenitore.querySelectorAll(".calvino-pulsante-tela"),
    ).find((b) => b.textContent === "Pausa") as HTMLButtonElement;
    expect(btnPausa).toBeDefined();
    expect(btnPausa.classList.contains("calvino-pulsante-tela--nascosto")).toBe(false);

    // Metti in pausa e riprendi
    btnPausa.click();
    expect(btnPausa.textContent).toBe("Riprendi");
    expect(driver.animazioneAttiva).toBe(false);

    btnPausa.click();
    expect(btnPausa.textContent).toBe("Pausa");
    expect(driver.animazioneAttiva).toBe(true);

    // Digitare nel campo prompt NON invia eventi tastiera alla tela
    const campoPrompt = contenitore.querySelector("textarea") as HTMLTextAreaElement;
    campoPrompt.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));

    // Digitare sul palco tela focalizzato INVIA l'evento alla tela
    const palco = contenitore.querySelector(".calvino-palco-tela") as HTMLElement;
    palco.focus();
    palco.dispatchEvent(new KeyboardEvent("keydown", { key: "x", bubbles: true }));
    await attendi();

    await istanza.controllore.inviaTesto("stampa(tasti)");
    expect(contenitore.textContent).toContain("x");
    expect(contenitore.textContent).not.toContain("ax");

    istanza.distruggi();
  });

  it("arresta immediatamente l'animazione su errore o ciclo infinito mostrando un solo pannello errore (US3)", async () => {
    const driver = creaDriverGraficoRegistratore();
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);

    const istanza = montaConsoleWeb(contenitore, {
      driverGrafico: driver,
      opzioniNucleo: { maxPassiEsecuzione: 2000 },
      adattatoreFile: {
        async selezionaFile() {
          return { stato: "annullato" };
        },
        async salvaFile() {},
      },
    });

    await istanza.controllore.inviaTesto(`
      Grafica.creaTela(200, 200)
      Grafica.anima(() => {
        mentre (vero) { }
      })
    `);

    // Simula due tick: il primo fallisce e ferma il ciclo, il secondo non fa nulla
    istanza.controllore.eseguiFotogrammaGrafico();
    istanza.controllore.eseguiFotogrammaGrafico();

    const pannelliErrore = contenitore.querySelectorAll(".calvino-pannello-diagnostica");
    expect(pannelliErrore).toHaveLength(1);
    expect(pannelliErrore[0].textContent).toContain("Errore di esecuzione");
    expect(driver.animazioneAttiva).toBe(false);

    // La console resta pienamente utilizzabile
    await istanza.controllore.inviaTesto("10 + 5");
    expect(contenitore.textContent).toContain("15");

    istanza.distruggi();
  });

  it("supporta /salva → /azzera (chiude tela) → /carica → /esegui (ricrea tela) per programmi grafici (US5)", async () => {
    let fileSalvato: { nome: string; contenuto: string } | null = null;
    const adattatore: AdattatoreFile = {
      async selezionaFile(): Promise<EsitoSelezioneFile> {
        if (!fileSalvato) return { stato: "annullato" };
        return {
          stato: "selezionato",
          nome: fileSalvato.nome,
          sorgente: fileSalvato.contenuto,
        };
      },
      async salvaFile(nome, contenuto) {
        fileSalvato = { nome, contenuto };
      },
    };

    const driver = creaDriverGraficoRegistratore();
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);
    const istanza = montaConsoleWeb(contenitore, {
      driverGrafico: driver,
      adattatoreFile: adattatore,
    });

    await istanza.controllore.inviaTesto("Grafica.creaTela(250, 150)");
    await istanza.controllore.inviaTesto('Grafica.sfondo("verde")');
    await istanza.controllore.inviaTesto("/salva prato.calvino");
    expect(fileSalvato?.nome).toBe("prato.calvino");

    // /azzera chiude e nasconde la tela
    await istanza.controllore.inviaTesto("/azzera");
    expect(istanza.controllore.ottieniStato().pannelloTela.visibile).toBe(false);

    // /carica + /esegui ricrea la tela
    await istanza.controllore.inviaTesto("/carica");
    await istanza.controllore.inviaTesto("/esegui");
    expect(istanza.controllore.ottieniStato().pannelloTela.visibile).toBe(true);
    expect(istanza.controllore.ottieniStato().pannelloTela.larghezza).toBe(250);
    expect(istanza.controllore.ottieniStato().pannelloTela.altezza).toBe(150);

    // /esci chiude la tela
    await istanza.controllore.inviaTesto("/esci");
    expect(istanza.controllore.ottieniStato().pannelloTela.visibile).toBe(false);

    istanza.distruggi();
  });
});
