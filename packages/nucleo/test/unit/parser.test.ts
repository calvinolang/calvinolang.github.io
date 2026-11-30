import { describe, expect, it } from "vitest";
import { analizzaLessico } from "../../src/lessico/lexer.js";
import { analizzaSintassi } from "../../src/sintassi/parser.js";

function parse(codice: string) {
  const { token } = analizzaLessico(codice, "test.calvino");
  return analizzaSintassi(token, codice, "test.calvino");
}

describe("Parser sintattico (discesa ricorsiva + Pratt)", () => {
  it("rispetta le precedenze aritmetiche, di potenza (destra) e logiche (e prima di o)", () => {
    const { programma, errori } = parse("2 + 3 * 4 ** 2 ** 3\nvero o falso e non falso");
    expect(errori).toHaveLength(0);
    expect(programma.istruzioni).toHaveLength(2);

    const expr1 = programma.istruzioni[0];
    expect(expr1.tipoNodo).toBe("IstruzioneEspressione");
    if (expr1.tipoNodo === "IstruzioneEspressione") {
      expect(expr1.espressione.tipoNodo).toBe("EspressioneBinaria");
      if (expr1.espressione.tipoNodo === "EspressioneBinaria") {
        expect(expr1.espressione.operatore).toBe("+");
        const mul = expr1.espressione.destra;
        expect(mul.tipoNodo).toBe("EspressioneBinaria");
        if (mul.tipoNodo === "EspressioneBinaria") {
          expect(mul.operatore).toBe("*");
          const pot = mul.destra;
          expect(pot.tipoNodo).toBe("EspressioneBinaria");
          if (pot.tipoNodo === "EspressioneBinaria") {
            // 4 ** (2 ** 3) — associativa a destra
            expect(pot.operatore).toBe("**");
            expect(pot.destra.tipoNodo).toBe("EspressioneBinaria");
          }
        }
      }
    }

    const expr2 = programma.istruzioni[1];
    if (expr2.tipoNodo === "IstruzioneEspressione" && expr2.espressione.tipoNodo === "EspressioneBinaria") {
      expect(expr2.espressione.operatore).toBe("o");
      expect(expr2.espressione.destra.tipoNodo).toBe("EspressioneBinaria");
    }
  });

  it("disambigua funzioni freccia, espressioni tra parentesi, oggetti e blocchi", () => {
    const codice = `
costante f1 = x => x * 2
costante f2 = (a: numero, b: numero): numero => a + b
costante f3 = (x: numero) => ({ valore: x })
costante f4 = (x: numero) => { ritorna x + 1 }
costante somma = (1 + 2) * 3
{ costante locale = 1 }
`;
    const { programma, errori } = parse(codice);
    expect(errori).toHaveLength(0);
    expect(programma.istruzioni).toHaveLength(6);
    expect(programma.istruzioni[5].tipoNodo).toBe("Blocco");
  });

  it("analizza cicli per (classico, di, in), scegli, prova/cattura/infine e annotazioni di tipo", () => {
    const codice = `
tipo Punto = { x: numero, y: numero, etichetta?: testo }
tipo Risultato = numero | testo
costante punti: Lista<Punto> = [{ x: 1, y: 2 }]
costante trasforma: (n: numero) => numero = (n) => n + 1

per (variabile i = 0; i < 3; i += 1) { stampa(i) }
per (costante p di punti) { stampa(p.x) }
per (costante k in punti[0]) { stampa(k) }

scegli (1) {
  caso 1:
    stampa("uno")
    interrompi
  predefinito:
    stampa("altro")
}

prova {
  lancia "errore"
} cattura (err) {
  stampa(err)
} infine {
  stampa("fine")
}
`;
    const { programma, errori } = parse(codice);
    expect(errori).toHaveLength(0);
    expect(programma.istruzioni.length).toBeGreaterThanOrEqual(9);
  });

  it("segnala errori didattici per costante senza valore, prova senza cattura/infine e OOP", () => {
    expect(parse("costante x").errori[0]?.codice).toBe("SIN007");
    expect(parse("prova { stampa(1) }").errori[0]?.codice).toBe("SIN008");
    expect(parse("class Persona {}").errori[0]?.codice).toBe("OOP001");
    expect(parse("vero && falso").errori[0]?.codice).toBe("SIN006");
    expect(parse("1 === 1").errori[0]?.codice).toBe("SIN005");
  });
});
