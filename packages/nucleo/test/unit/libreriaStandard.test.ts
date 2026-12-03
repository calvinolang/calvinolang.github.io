import { describe, expect, it } from "vitest";
import { esegui } from "../../src/index.js";

describe("Libreria standard italiana", () => {
  it("supporta conversioni, tipoDi, chiavi, valori e intervallo (estremo fine incluso)", () => {
    const res = esegui(`
stampa(inTesto(42), inNumero("3.5") + 1, inBooleano("vero"), inBooleano(0))
stampa(tipoDi 10, tipoDi "a", tipoDi vero, tipoDi nullo, tipoDi [1], tipoDi {}, tipoDi stampa)
costante ogg = { nome: "Ada", punti: 100 }
stampa(chiavi(ogg))
stampa(valori(ogg))
stampa(intervallo(1, 5))
stampa(intervallo(0, 10, 3))
stampa(intervallo(5, 1, -2))
`);
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual([
      "42 4.5 vero falso",
      "numero testo booleano nullo lista oggetto funzione",
      '["nome", "punti"]',
      '["Ada", 100]',
      "[1, 2, 3, 4, 5]",
      "[0, 3, 6, 9]",
      "[5, 3, 1]",
    ]);
  });

  it("supporta tutti i metodi su testo inclusa sostituzione globale", () => {
    const res = esegui(`
costante t = "  Ciao Mondo Ciao  "
stampa(t.pulisci())
stampa("calvino".maiuscolo(), "CALVINO".minuscolo())
stampa("programmazione".sottotesto(0, 4), "programmazione".lunghezza)
stampa("banana".posizioneDi("na"), "banana".sostituisci("a", "o"))
stampa("abc".inverti(), "a,b,c".dividi(","), "ciao".contiene("ia"), "ciao"[1])
`);
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual([
      "Ciao Mondo Ciao",
      "CALVINO calvino",
      "prog 14",
      "2 bonono",
      'cba ["a", "b", "c"] vero i',
    ]);
  });

  it("garantisce non-mutazione di .inverti() e .ordina() e mutazione su .aggiungi()/.rimuoviUltimo()", () => {
    const res = esegui(`
costante originali = [10, 2, 30, 5]
costante inv = originali.inverti()
costante ord = originali.ordina()
costante dec = originali.ordina((a, b) => b - a)
stampa(originali)
stampa(inv)
stampa(ord)
stampa(dec)

originali.aggiungi(99)
costante tolto = originali.rimuoviUltimo()
stampa(tolto, originali.lunghezza, originali.contiene(30))
stampa(originali.mappa((x) => x * 2))
stampa(originali.filtra((x) => x >= 10))
stampa(originali.riduci((acc, x) => acc + x, 0))
stampa(originali.trova((x) => x > 10), originali.trova((x) => x > 100))
stampa(originali.fetta(1, 3), originali.unisci(" - "))
`);
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual([
      "[10, 2, 30, 5]",
      "[5, 30, 2, 10]",
      "[2, 5, 10, 30]",
      "[30, 10, 5, 2]",
      "99 4 vero",
      "[20, 4, 60, 10]",
      "[10, 30]",
      "47",
      "30 nullo",
      "[2, 30] 10 - 2 - 30 - 5",
    ]);
  });

  it("fornisce l'oggetto Matematica completo", () => {
    const res = esegui(`
stampa(Matematica.arrotonda(Matematica.PI * 100) / 100)
stampa(Matematica.arrotonda(Matematica.E * 100) / 100)
stampa(Matematica.radice(16), Matematica.potenza(2, 8), Matematica.assoluto(-7))
stampa(Matematica.pavimento(3.9), Matematica.soffitto(3.1))
stampa(Matematica.minimo(9, 2, 5), Matematica.massimo(9, 2, 5))
stampa(Matematica.divisioneIntera(17, 5))
costante c = Matematica.casuale()
stampa(c >= 0 e c < 1)
stampa(Matematica.seno(0), Matematica.coseno(0), Matematica.tangente(0), Matematica.logaritmo(1))
`);
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual([
      "3.14",
      "2.72",
      "4 256 7",
      "3 4",
      "2 9",
      "3",
      "vero",
      "0 1 0 0",
    ]);
  });

  it("esegue .perOgni(fn) in ordine passando elemento e indice e restituendo vuoto (T049)", () => {
    const res = esegui(`
costante parole = ["uno", "due", "tre"]
variabile accumulo: testo[] = []
parole.perOgni((parola, indice) => {
  accumulo.aggiungi(\`\${indice}-\${parola}\`)
})
variabile somma = 0
[10, 20, 30].perOgni((n) => {
  somma += n
})
stampa(accumulo.unisci(", "))
stampa(somma)
`);
    expect(res.successo).toBe(true);
    expect(res.stampe).toEqual(["0-uno, 1-due, 2-tre", "60"]);

    const ritorno = esegui("[1, 2].perOgni((x) => { stampa(x) })");
    expect(ritorno.successo).toBe(true);
    expect(ritorno.haValore).toBe(false);
    expect(ritorno.stampe).toEqual(["1", "2"]);
  });
});
