import { describe, expect, it } from "vitest";
import { creaSessione, esegui } from "../../src/index.js";

function generaProgrammaDidattico200Righe(): string {
  const righe: string[] = [
    "// Programma didattico di circa 200 righe per verifica SC-005",
    "tipo Misura = { indice: numero, valore: numero, etichetta: testo }",
    "funzione quadrato(n: numero): numero {",
    "  ritorna n * n",
    "}",
    "funzione classifica(v: numero): testo {",
    '  se (v < 20) { ritorna "basso" }',
    '  altrimenti se (v < 100) { ritorna "medio" }',
    '  altrimenti { ritorna "alto" }',
    "}",
    "variabile sommaTotale = 0",
    "variabile misure: Lista<Misura> = []",
  ];

  for (let i = 1; i <= 45; i++) {
    righe.push(`costante v${i} = quadrato(${i}) + ${i}`);
    righe.push(`sommaTotale += v${i}`);
    righe.push(`misure.aggiungi({ indice: ${i}, valore: v${i}, etichetta: classifica(v${i}) })`);
    righe.push(`// passo completato ${i}`);
  }

  righe.push(
    "costante alte = misure.filtra((m) => m.etichetta == \"alto\")",
    "costante valoriAlti = alte.mappa((m) => m.valore)",
    "costante ridotto = valoriAlti.riduci((acc, x) => acc + x, 0)",
    "stampa(sommaTotale, alte.lunghezza, ridotto)",
  );

  return righe.join("\n");
}

describe("Prestazioni didattiche (SC-005)", () => {
  it("verifica ed esegue un programma di ~200 righe ben sotto 1 secondo", () => {
    const programma = generaProgrammaDidattico200Righe();
    expect(programma.split("\n").length).toBeGreaterThanOrEqual(190);

    const inizio = performance.now();
    const res = esegui(programma, { origine: "benchmark.calvino" });
    const durataMs = performance.now() - inizio;

    expect(res.successo).toBe(true);
    expect(res.stampe).toHaveLength(1);
    expect(durataMs).toBeLessThan(1000);
  });

  it("valuta un comando interattivo nella sessione sotto 100 ms", () => {
    const sessione = creaSessione();
    sessione.valuta("costante numeri = intervallo(1, 50)");

    const inizio = performance.now();
    const res = sessione.valuta("numeri.mappa((x) => x * 2).riduci((a, b) => a + b, 0)");
    const durataMs = performance.now() - inizio;

    expect(res.successo).toBe(true);
    expect(durataMs).toBeLessThan(100);
  });
});
