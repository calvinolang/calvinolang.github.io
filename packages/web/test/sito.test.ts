// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  CATALOGO_ESEMPI,
  COLORI_ITALIANI,
  creaDriverAgentiRegistratore,
  creaDriverGraficoRegistratore,
  esegui,
} from "@calvino/nucleo";
import {
  LEZIONI_TUTORIAL,
  SEZIONI_SINTASSI,
  montaSitoCalvino,
} from "../src/index.js";

const radiceRepo = process.cwd();

describe("Nuovo Sito Web Calvino (Tappa 7 / US1–US5, SC-001–SC-005)", () => {
  afterEach(() => {
    document.body.textContent = "";
  });

  it("verifica che tutte le 8 lezioni del tutorial compilino ed eseguano senza errori nel nucleo unico (SC-001)", () => {
    expect(LEZIONI_TUTORIAL.length).toBeGreaterThanOrEqual(7);

    for (const lezione of LEZIONI_TUTORIAL) {
      const driverGrafico = creaDriverGraficoRegistratore();
      const driverAgenti = creaDriverAgentiRegistratore();
      const esito = esegui(lezione.codice, {
        origine: `lezione_${lezione.numero}.calvino`,
        driverGrafico,
        driverAgenti,
      });

      expect(
        esito.successo,
        `Errore nella lezione '${lezione.id}': ${JSON.stringify(esito.errori)}`,
      ).toBe(true);
      expect(esito.stampe.length).toBeGreaterThan(0);
    }
  });

  it("monta tutte le sezioni con il nuovo logo, i 5 tab sintassi, i 18 esempi filtrabili e Prova in console", async () => {
    const driverGrafico = creaDriverGraficoRegistratore();
    const driverAgenti = creaDriverAgentiRegistratore();
    const contenitore = document.createElement("div");
    document.body.appendChild(contenitore);

    const sito = montaSitoCalvino(contenitore, {
      opzioniConsole: {
        driverGrafico,
        driverAgenti,
        adattatoreFile: {
          async selezionaFile() {
            return { stato: "annullato" };
          },
          async salvaFile() {},
        },
      },
    });

    // Sezioni principali e nuovo logo trasparente
    for (const idSez of ["#inizio", "#console", "#tutorial", "#sintassi", "#esempi", "#strumenti"]) {
      expect(contenitore.querySelector(idSez), `Sezione mancante: ${idSez}`).not.toBeNull();
    }
    const logoNav = contenitore.querySelector("img.sito-marchio-logo") as HTMLImageElement | null;
    const logoHero = contenitore.querySelector("img.sito-hero-logo") as HTMLImageElement | null;
    expect(logoNav?.getAttribute("src")).toBeTruthy();
    expect(logoHero?.getAttribute("src")).toBeTruthy();
    expect(contenitore.querySelector("h1.sito-hero-titolo")?.textContent).toBe("Calvino");

    // Espansione / riduzione a tutto schermo della console web
    const cornice = contenitore.querySelector(".sito-cornice-console") as HTMLElement;
    const btnEspandi = contenitore.querySelector(".sito-btn-espandi") as HTMLButtonElement;
    expect(btnEspandi.textContent).toBe("Espandi a tutto schermo");
    btnEspandi.click();
    expect(cornice.classList.contains("sito-cornice-console--espansa")).toBe(true);
    expect(btnEspandi.textContent).toBe("Riduci finestra");
    btnEspandi.click();
    expect(cornice.classList.contains("sito-cornice-console--espansa")).toBe(false);
    expect(btnEspandi.textContent).toBe("Espandi a tutto schermo");

    // 5 tab sintassi + tavolozza 19 colori italiani nel tab Grafica
    expect(SEZIONI_SINTASSI).toHaveLength(5);
    const tabGrafica = contenitore.querySelector(
      'button[data-tab-sintassi="grafica"]',
    ) as HTMLButtonElement;
    tabGrafica.click();
    expect(contenitore.querySelectorAll(".sito-chip-colore")).toHaveLength(
      Object.keys(COLORI_ITALIANI).length,
    );

    // Galleria: inizialmente 18 schede, filtro Cosmicomiche ne mostra 5
    expect(contenitore.querySelectorAll(".sito-scheda-esempio")).toHaveLength(
      CATALOGO_ESEMPI.length,
    );
    const filtroCosmo = contenitore.querySelector(
      'button[data-filtro-galleria="cosmicomiche"]',
    ) as HTMLButtonElement;
    filtroCosmo.click();
    const schedeCosmo = contenitore.querySelectorAll(".sito-scheda-esempio");
    expect(schedeCosmo).toHaveLength(5);
    expect(contenitore.querySelector(".sito-contatore-esempi")?.textContent).toContain(
      "Mostrati 5 di",
    );

    // Prova in console da una lezione del tutorial
    await sito.provaLezione("il_primo_segno");
    expect(contenitore.textContent).toContain("Benvenuto nel laboratorio di Calvino!");

    // Prova in console da un esempio grafico e poi da uno ad agenti
    await sito.provaEsempio("spirale_logaritmica");
    expect(sito.console.controllore.ottieniStato().pannelloTela.visibile).toBe(true);

    await sito.provaEsempio("tutto_in_un_punto");
    expect(sito.console.controllore.ottieniStato().pannelloTela.visibile).toBe(false);
    expect(sito.console.controllore.ottieniStato().pannelloMondo.visibile).toBe(true);

    // Audit Principio VI sul testo renderizzato e sul README
    const testoPagina = contenitore.textContent ?? "";
    expect(testoPagina).toContain("Nota sul diritto d'autore");
    expect(testoPagina).not.toMatch(/\b(Qfwfq|approvato dagli eredi|Mondadori|Einaudi)\b/i);

    const readme = readFileSync(resolve(radiceRepo, "README.md"), "utf8");
    expect(readme).toContain("calvinolang.github.io");
    expect(readme).toContain("Diritto d'autore");
    expect(readme).not.toMatch(/\b(Qfwfq|approvato dagli eredi|Mondadori|Einaudi)\b/i);

    sito.distruggi();
  });
});
