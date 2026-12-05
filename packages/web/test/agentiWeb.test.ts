// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  creaDriverAgentiRegistratore,
  creaDriverGraficoRegistratore,
} from "@calvino/nucleo";
import {
  montaConsoleWeb,
  type AdattatoreFile,
  type EsitoSelezioneFile,
} from "../src/index.js";

describe("Console Web + Libreria Agenti (happy-dom) — US1, US3, US4, US5", () => {
  afterEach(() => {
    document.body.textContent = "";
    vi.restoreAllMocks();
  });

  it("mantiene nascosto il pannello mondo su codice non ad agenti e lo apre su Agenti.creaMondo (US1 / US3)", async () => {
    const driverAgenti = creaDriverAgentiRegistratore();
    const suSalvaImmagineMondo = vi.fn();
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);

    const istanza = montaConsoleWeb(contenitore, {
      driverGrafico: creaDriverGraficoRegistratore(),
      driverAgenti,
      suSalvaImmagineMondo,
      adattatoreFile: {
        async selezionaFile() {
          return { stato: "annullato" };
        },
        async salvaFile() {},
      },
    });

    const pannello = contenitore.querySelector(".calvino-pannello-mondo") as HTMLElement;
    expect(pannello).not.toBeNull();
    expect(pannello.classList.contains("calvino-pannello-tela--nascosto")).toBe(true);

    await istanza.controllore.inviaTesto("2 + 2");
    expect(pannello.classList.contains("calvino-pannello-tela--nascosto")).toBe(true);

    await istanza.controllore.inviaTesto(`
      Agenti.semeCasuale(42)
      Agenti.creaMondo(20, 15)
      Agenti.crea(6, "formica")
      Agenti.adOgniPasso(() => {
        Agenti.chiedi(Agenti.tutti(), (a) => {
          a.avanza(1)
        })
      })
    `);

    expect(pannello.classList.contains("calvino-pannello-tela--nascosto")).toBe(false);
    expect(contenitore.querySelector(".calvino-titolo-mondo")?.textContent).toBe(
      "Mondo 20 × 15 · Passo 0 · Agenti: 6",
    );

    const pulsanti = Array.from(
      pannello.querySelectorAll(".calvino-pulsante-tela"),
    ) as HTMLButtonElement[];
    const btnPausa = pulsanti.find((b) => b.textContent === "Pausa")!;
    const btnPasso = pulsanti.find((b) => b.textContent === "Passo singolo")!;
    const btnSalva = pulsanti.find((b) => b.textContent === "Salva immagine")!;
    const btnChiudi = pulsanti.find((b) => b.textContent === "Chiudi mondo")!;

    // Pausa e Avvia
    btnPausa.click();
    expect(btnPausa.textContent).toBe("Avvia");
    expect(driverAgenti.simulazioneAttiva).toBe(false);

    // Passo singolo avanza esattamente di 1 passo
    btnPasso.click();
    expect(contenitore.querySelector(".calvino-titolo-mondo")?.textContent).toBe(
      "Mondo 20 × 15 · Passo 1 · Agenti: 6",
    );

    // Avvia riprende
    btnPausa.click();
    expect(btnPausa.textContent).toBe("Pausa");
    expect(driverAgenti.simulazioneAttiva).toBe(true);

    // Salva immagine e Chiudi mondo
    btnSalva.click();
    expect(suSalvaImmagineMondo).toHaveBeenCalledTimes(1);

    btnChiudi.click();
    expect(pannello.classList.contains("calvino-pannello-tela--nascosto")).toBe(true);

    istanza.distruggi();
  });

  it("arresta immediatamente la simulazione su ciclo infinito in adOgniPasso mostrando 1 solo pannello errore (US4)", async () => {
    const driverAgenti = creaDriverAgentiRegistratore();
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);

    const istanza = montaConsoleWeb(contenitore, {
      driverGrafico: creaDriverGraficoRegistratore(),
      driverAgenti,
      opzioniNucleo: { maxPassiEsecuzione: 2000 },
      adattatoreFile: {
        async selezionaFile() {
          return { stato: "annullato" };
        },
        async salvaFile() {},
      },
    });

    await istanza.controllore.inviaTesto(`
      Agenti.creaMondo(10, 10)
      Agenti.adOgniPasso(() => {
        mentre (vero) { }
      })
    `);

    istanza.controllore.eseguiPassoAgenti();
    istanza.controllore.eseguiPassoAgenti();

    const pannelliErrore = contenitore.querySelectorAll(".calvino-pannello-diagnostica");
    expect(pannelliErrore).toHaveLength(1);
    expect(pannelliErrore[0].textContent).toContain("Errore di esecuzione");
    expect(driverAgenti.simulazioneAttiva).toBe(false);

    // La console resta reattiva
    await istanza.controllore.inviaTesto("3 * 7");
    expect(contenitore.textContent).toContain("21");

    istanza.distruggi();
  });

  it("supporta /salva → /azzera → /carica → /esegui e convivenza pulita con Grafica (US5)", async () => {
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

    const driverGrafico = creaDriverGraficoRegistratore();
    const driverAgenti = creaDriverAgentiRegistratore();
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);

    const istanza = montaConsoleWeb(contenitore, {
      driverGrafico,
      driverAgenti,
      adattatoreFile: adattatore,
    });

    // Passaggio da Grafica animata ad Agenti: l'animazione Grafica viene messa in pausa
    await istanza.controllore.inviaTesto("Grafica.creaTela(200, 200)");
    await istanza.controllore.inviaTesto("Grafica.anima(() => { Grafica.sfondo(\"nero\") })");
    expect(driverGrafico.animazioneAttiva).toBe(true);

    await istanza.controllore.inviaTesto("Agenti.creaMondo(12, 12)");
    await istanza.controllore.inviaTesto("Agenti.crea(4)");
    expect(driverGrafico.animazioneAttiva).toBe(false);
    expect(istanza.controllore.ottieniStato().pannelloMondo.visibile).toBe(true);

    // Salva, azzera, ricarica, esegui
    await istanza.controllore.inviaTesto("/salva mondo.calvino");
    expect(fileSalvato?.nome).toBe("mondo.calvino");

    await istanza.controllore.inviaTesto("/azzera");
    expect(istanza.controllore.ottieniStato().pannelloMondo.visibile).toBe(false);
    expect(istanza.controllore.ottieniStato().pannelloTela.visibile).toBe(false);

    await istanza.controllore.inviaTesto("/carica");
    await istanza.controllore.inviaTesto("/esegui");
    expect(istanza.controllore.ottieniStato().pannelloMondo.visibile).toBe(true);
    expect(istanza.controllore.ottieniStato().pannelloMondo.numeroAgenti).toBe(4);

    // /esci chiude il mondo
    await istanza.controllore.inviaTesto("/esci");
    expect(istanza.controllore.ottieniStato().pannelloMondo.visibile).toBe(false);

    istanza.distruggi();
  });
});
