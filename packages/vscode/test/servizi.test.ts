import { describe, expect, it } from "vitest";
import { CATALOGO_ESEMPI, COLORI_ITALIANI } from "@calvino/nucleo";
import {
  analizzaDocumentoCalvino,
  calcolaCompletamenti,
  calcolaHover,
  creaVociQuickPickEsempi,
  eseguiDocumentoCalvino,
  ottieniEsempioPerId,
  VOCI_MEMBRI_AGENTI,
  VOCI_MEMBRI_GRAFICA,
  VOCI_MEMBRI_MATEMATICA,
} from "../src/index.js";

describe("Servizi puri @calvino/vscode (US2, US3, US4 / SC-001, SC-002)", () => {
  it("non produce alcun falso positivo diagnostico su tutti i 18 esempi ufficiali della Tappa 5 (SC-001)", () => {
    expect(CATALOGO_ESEMPI.length).toBeGreaterThanOrEqual(17);
    for (const esempio of CATALOGO_ESEMPI) {
      const segnalazioni = analizzaDocumentoCalvino(
        esempio.sorgente,
        esempio.percorsoFile,
      );
      expect(
        segnalazioni,
        `Falso positivo su ${esempio.id}: ${JSON.stringify(segnalazioni)}`,
      ).toHaveLength(0);
    }
  });

  it("segnala con coordinate 0-based esatte errori lessicali, sintattici e di tipo con spiegazione e suggerimento in italiano", () => {
    const sorgente = 'costante a = 1\ncostante eta: numero = "ventidue"\n';
    const segnalazioni = analizzaDocumentoCalvino(sorgente, "prova.calvino");
    expect(segnalazioni.length).toBeGreaterThanOrEqual(1);

    const prima = segnalazioni[0];
    expect(prima.sorgente).toBe("Calvino");
    expect(prima.rigaInizio).toBe(1);
    expect(prima.rigaFine).toBe(1);
    expect(prima.colonnaFine).toBeGreaterThan(prima.colonnaInizio);
    expect(prima.messaggio).toContain("Cosa è successo:");
    expect(prima.messaggio).toContain("Suggerimento:");

    // Errore riassegnazione costante
    const errCost = analizzaDocumentoCalvino("costante x = 5\nx = 10\n", "cost.calvino");
    expect(errCost).toHaveLength(1);
    expect(errCost[0].rigaInizio).toBe(1);
    expect(errCost[0].messaggio).toContain("costante");
  });

  it("fornisce completamento contestuale su contesto generale, Matematica., Grafica., Agenti., colori e commenti (SC-002)", () => {
    // Contesto generale
    const gen = calcolaCompletamenti("cos", 0, 3);
    expect(gen.some((v) => v.nome === "costante")).toBe(true);

    // Matematica.
    const mat = calcolaCompletamenti("Matematica.", 0, "Matematica.".length);
    expect(mat.length).toBe(VOCI_MEMBRI_MATEMATICA.length);
    expect(mat.some((v) => v.nome === "radice")).toBe(true);
    expect(mat.some((v) => v.nome === "PI")).toBe(true);

    // Grafica. con filtro prefisso
    const graTutti = calcolaCompletamenti("Grafica.", 0, "Grafica.".length);
    expect(graTutti.length).toBe(VOCI_MEMBRI_GRAFICA.length);
    const graCer = calcolaCompletamenti("Grafica.cer", 0, "Grafica.cer".length);
    expect(graCer.map((v) => v.nome)).toContain("cerchio");

    // Agenti.
    const ageTutti = calcolaCompletamenti("Agenti.", 0, "Agenti.".length);
    expect(ageTutti.length).toBe(VOCI_MEMBRI_AGENTI.length);
    expect(ageTutti.some((v) => v.nome === "diffondi")).toBe(true);

    // Colori italiani dentro stringa di colore
    const colori = calcolaCompletamenti('Grafica.sfondo("', 0, 'Grafica.sfondo("'.length);
    expect(colori.length).toBe(Object.keys(COLORI_ITALIANI).length);
    expect(colori.some((v) => v.nome === "azzurro")).toBe(true);

    // Dentro commenti di riga o blocco -> nessun completamento
    expect(calcolaCompletamenti("// Grafica.", 0, 11)).toEqual([]);
    expect(calcolaCompletamenti("/* commento\nGrafica.", 1, 8)).toEqual([]);
  });

  it("fornisce schede hover in italiano per parole chiave, tipi e funzioni delle librerie", () => {
    const hoverCostante = calcolaHover("costante x = 10", 0, 3);
    expect(hoverCostante?.contenutoMarkdown).toContain("immutabile");

    const hoverGrafica = calcolaHover("Grafica.cerchio(100, 100, 50)", 0, 10);
    expect(hoverGrafica?.titolo).toContain("Grafica.cerchio");
    expect(hoverGrafica?.contenutoMarkdown).toContain("diametro");

    const hoverAgenti = calcolaHover("Agenti.diffondi(\"feromone\", 0.2)", 0, 9);
    expect(hoverAgenti?.titolo).toContain("Agenti.diffondi");
    expect(hoverAgenti?.contenutoMarkdown).toContain("conservativo");

    const hoverCommento = calcolaHover("// Grafica.cerchio(0, 0, 10)", 0, 12);
    expect(hoverCommento).toBeNull();
  });

  it("esegue programmi di testo, grafica, agenti, errori runtime e protegge dai cicli infiniti", () => {
    // Testo valido
    const ok = eseguiDocumentoCalvino('stampa("Ciao!")\n2 + 3\n', "ciao.calvino");
    expect(ok.successo).toBe(true);
    expect(ok.righeOutput).toContain("Ciao!");
    expect(ok.righeOutput).toContain("↳ 5");
    expect(ok.haUsatoGrafica).toBe(false);
    expect(ok.haUsatoAgenti).toBe(false);

    // Grafica -> avviso console web
    const gra = eseguiDocumentoCalvino(
      'Grafica.creaTela(200, 200)\nGrafica.sfondo("nero")\nstampa("disegnato")\n',
      "tela.calvino",
    );
    expect(gra.successo).toBe(true);
    expect(gra.haUsatoGrafica).toBe(true);
    expect(gra.righeOutput.some((r) => r.includes("console web di Calvino"))).toBe(true);

    // Agenti -> avviso console web
    const age = eseguiDocumentoCalvino(
      'Agenti.creaMondo(10, 10)\nAgenti.crea(3)\nstampa(Agenti.conta())\n',
      "mondo.calvino",
    );
    expect(age.successo).toBe(true);
    expect(age.haUsatoAgenti).toBe(true);
    expect(age.righeOutput).toContain("3");
    expect(age.righeOutput.some((r) => r.includes("libreria Agenti"))).toBe(true);

    // Ciclo infinito bloccato in sicurezza
    const inf = eseguiDocumentoCalvino("mentre (vero) { }", "loop.calvino", 1500);
    expect(inf.successo).toBe(false);
    expect(inf.erroriFormattati[0]).toContain("Errore di esecuzione");
    expect(inf.erroriFormattati[0]).toContain("Suggerimento:");
  });

  it("espone tutti i 18 esempi nel formato QuickPick in italiano", () => {
    const voci = creaVociQuickPickEsempi();
    expect(voci).toHaveLength(CATALOGO_ESEMPI.length);
    const spirale = voci.find((v) => v.id === "spirale_logaritmica");
    expect(spirale?.description).toContain("Cosmicomiche");
    expect(spirale?.detail).toContain("Riferimento: «La spirale»");
    expect(ottieniEsempioPerId("spirale_logaritmica")?.sorgente).toContain("Grafica.creaTela");
  });
});
