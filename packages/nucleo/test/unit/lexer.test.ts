import { describe, expect, it } from "vitest";
import { analizzaLessico } from "../../src/lessico/lexer.js";

describe("Analizzatore lessicale (lexer)", () => {
  it("riconosce parole chiave italiane inclusi e, o, non e identificatori accentati", () => {
    const codice = `costante età = 20\nvariabile città = "Torino"\nse (età >= 18 e non falso o vero) { stampa(città) }`;
    const { token, errori } = analizzaLessico(codice, "test.calvino");

    expect(errori).toHaveLength(0);
    const tipi = token.map((t) => t.tipo);
    expect(tipi).toContain("Costante");
    expect(tipi).toContain("Variabile");
    expect(tipi).toContain("Se");
    expect(tipi).toContain("E");
    expect(tipi).toContain("Non");
    expect(tipi).toContain("O");
    expect(tipi).toContain("Vero");
    expect(tipi).toContain("Falso");

    const idNomi = token.filter((t) => t.tipo === "Identificatore").map((t) => t.lessema);
    expect(idNomi).toEqual(["età", "città", "età", "stampa", "città"]);
  });

  it("gestisce numeri interi, decimali, stringhe singole/doppie e template interpolati", () => {
    const codice = `42 3.14 "ciao\\nmondo" 'ok' \`somma: \${1 + 2}!\``;
    const { token, errori } = analizzaLessico(codice);

    expect(errori).toHaveLength(0);
    expect(token[0]).toMatchObject({ tipo: "Numero", valore: 42 });
    expect(token[1]).toMatchObject({ tipo: "Numero", valore: 3.14 });
    expect(token[2]).toMatchObject({ tipo: "Testo", valore: "ciao\nmondo" });
    expect(token[3]).toMatchObject({ tipo: "Testo", valore: "ok" });
    expect(token[4]).toMatchObject({ tipo: "TemplateInizio", valore: "somma: " });
    expect(token[8]).toMatchObject({ tipo: "TemplateFine", valore: "!" });
  });

  it("ignora commenti monoriga e multiriga e segnala commento non chiuso", () => {
    const ok = analizzaLessico("// commento\n/* blocco\nsu due righe */\n42");
    expect(ok.errori).toHaveLength(0);
    expect(ok.token[0]).toMatchObject({ tipo: "Numero", valore: 42 });

    const err = analizzaLessico("costante x = 1\n/* mai chiuso");
    expect(err.errori).toHaveLength(1);
    expect(err.errori[0]).toMatchObject({
      codice: "LES002",
      categoria: "Errore lessicale",
      riga: 2,
      colonna: 1,
    });
  });

  it("emette token dedicati per parole OOP vietate, ===/!== e &&/||/!", () => {
    const { token, errori } = analizzaLessico("class classe this new === !== && || !");
    expect(errori).toHaveLength(0);
    expect(token.slice(0, 9).map((t) => t.tipo)).toEqual([
      "ParolaVietataOOP",
      "ParolaVietataOOP",
      "ParolaVietataOOP",
      "ParolaVietataOOP",
      "UguaglianzaStrettaJS",
      "UguaglianzaStrettaJS",
      "OperatoreLogicoJS",
      "OperatoreLogicoJS",
      "OperatoreLogicoJS",
    ]);
  });

  it("segnala stringa monoriga non chiusa con riga e colonna esatte", () => {
    const { errori } = analizzaLessico('costante s = "ciao\n42', "esempio.calvino");
    expect(errori).toHaveLength(1);
    expect(errori[0]).toMatchObject({
      codice: "LES001",
      categoria: "Errore lessicale",
      origine: "esempio.calvino",
      riga: 1,
      colonna: 14,
    });
  });
});
