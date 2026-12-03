import { describe, expect, it } from "vitest";
import {
  esegui,
  formattaDiagnosticaTesto,
  suggerisciSimile,
} from "../../src/index.js";

const GERGO_INGLESE_VIETATO = [
  "SyntaxError",
  "TypeError",
  "ReferenceError",
  "RangeError",
  "undefined",
  "NaN",
  "Infinity",
  "at Object.",
  "Stack trace",
];

describe("Diagnostica didattica in italiano", () => {
  it("suggerisciSimile trova candidati con refusi di 1-2 caratteri", () => {
    expect(suggerisciSimile("stamap", ["stampa", "inTesto", "intervallo"])).toBe("stampa");
    expect(suggerisciSimile("/aiut", ["/aiuto", "/carica", "/esegui", "/esci"])).toBe("/aiuto");
    expect(suggerisciSimile("nom", ["nome", "eta"])).toBe("nome");
    expect(suggerisciSimile("completamenteDiverso", ["stampa", "chiavi"])).toBeUndefined();
  });

  it("formattaDiagnosticaTesto produce un blocco leggibile e privo di codici ANSI", () => {
    const res = esegui('costante x: numero = "ciao"', { origine: "prova.calvino" });
    expect(res.successo).toBe(false);
    const testo = formattaDiagnosticaTesto(res.errori[0]);

    expect(testo).toContain("✖ Errore di tipo in prova.calvino (riga 1, colonna 22)");
    expect(testo).toContain('1 │ costante x: numero = "ciao"');
    expect(testo).toContain("^^^^^^");
    expect(testo).toContain("Cosa è successo:");
    expect(testo).toContain("Suggerimento:");
    expect(testo).not.toMatch(/\x1b\[/);
  });

  it("non espone mai gergo inglese né stack trace in nessuna categoria di errore", () => {
    const casi = [
      'costante s = "non chiusa',
      "/* commento non chiuso",
      "se (vero { stampa(1) }",
      "class Persona {}",
      "costante x = vero && falso",
      "costante y = 1 === 1",
      'costante z = "Punteggio: " + 10',
      "costante a = 1\na = 2",
      "stampa(sconosciuta)",
      "stampa(10 / 0)",
      "costante l = [1, 2]\nstampa(l[10])",
      "costante p = { nome: 'Ada' }\nstampa(p.nom)",
      "costante bad = vero & falso",
    ];

    for (const codice of casi) {
      const res = esegui(codice, { origine: "check.calvino" });
      expect(res.successo).toBe(false);
      expect(res.errori.length).toBeGreaterThan(0);

      for (const err of res.errori) {
        expect(err.riga).toBeGreaterThanOrEqual(1);
        expect(err.colonna).toBeGreaterThanOrEqual(1);
        expect(err.messaggio.trim().length).toBeGreaterThan(0);
        expect(err.suggerimento.trim().length).toBeGreaterThan(0);

        const testo = formattaDiagnosticaTesto(err);
        for (const vietato of GERGO_INGLESE_VIETATO) {
          expect(testo).not.toContain(vietato);
        }
        expect(testo).not.toMatch(/\bAND\b/);
      }
    }
  });
});
