import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { creaSessione, esegui } from "../../src/index.js";

const dirCorrente = fileURLToPath(new URL(".", import.meta.url));
const dirSrcNucleo = resolve(dirCorrente, "../../src");

function raccogliFileTs(cartella: string): string[] {
  const risultati: string[] = [];
  for (const voce of readdirSync(cartella)) {
    const percorso = join(cartella, voce);
    if (statSync(percorso).isDirectory()) {
      risultati.push(...raccogliFileTs(percorso));
    } else if (voce.endsWith(".ts")) {
      risultati.push(percorso);
    }
  }
  return risultati;
}

describe("Portabilità browser di @calvino/nucleo (US4 / SC-006)", () => {
  it("non importa alcun modulo node:* né usa globali specifici di Node.js in packages/nucleo/src", () => {
    const fileTs = raccogliFileTs(dirSrcNucleo);
    expect(fileTs.length).toBeGreaterThan(0);

    const patternVietati = [
      /from\s+["']node:/,
      /import\s+["']node:/,
      /from\s+["']p5["']/,
      /import\s+["']p5["']/,
      /\bprocess\b/,
      /\bBuffer\b/,
      /\brequire\s*\(/,
      /\b__dirname\b/,
      /\b__filename\b/,
      /\x1b\[/,
    ];

    for (const file of fileTs) {
      const contenuto = readFileSync(file, "utf8");
      for (const regex of patternVietati) {
        expect(contenuto, `Pattern vietato ${regex} trovato in ${file}`).not.toMatch(regex);
      }
    }
  });

  it("esegue programmi e sessioni in completo isolamento tramite callback suStampa", () => {
    const righeCatturate: string[] = [];
    const res = esegui(
      `
costante nomi = ["Ada", "Carlo"]
per (costante n di nomi) {
  stampa(\`Ciao, \${n}!\`)
}
`,
      {
        origine: "browser.calvino",
        suStampa: (r) => righeCatturate.push(r),
      },
    );

    expect(res.successo).toBe(true);
    expect(righeCatturate).toEqual(["Ciao, Ada!", "Ciao, Carlo!"]);
    expect(res.stampe).toEqual(righeCatturate);

    const sessione = creaSessione({ suStampa: (r) => righeCatturate.push(r) });
    expect(sessione.valuta("stampa(2 + 3)").successo).toBe(true);
    expect(righeCatturate[righeCatturate.length - 1]).toBe("5");
  });
});
