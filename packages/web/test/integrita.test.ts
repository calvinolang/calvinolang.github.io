import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const dirTest = fileURLToPath(new URL(".", import.meta.url));
const radiceRepo = resolve(dirTest, "../../..");
const dirWebSrc = resolve(dirTest, "../src");

const PERCORSI_OBSOLETI_GROOVY_2015 = [
  "Calvino.groovy",
  "Webviewer-1.html",
  "calvino.zip",
  "calvino.pdf",
  "css",
  "js",
  "less",
  "img",
  "fonts",
  "font-awesome",
  "mail",
];

function elencaFileTs(dir: string): string[] {
  const risultati: string[] = [];
  for (const voce of readdirSync(dir)) {
    const completo = join(dir, voce);
    if (statSync(completo).isDirectory()) {
      risultati.push(...elencaFileTs(completo));
    } else if (completo.endsWith(".ts")) {
      risultati.push(completo);
    }
  }
  return risultati;
}

describe("Integrità pubblicazione GitHub Pages, rimozione Groovy 2015 e uso di @calvino/nucleo (Tappa 7 / Principi III e VII)", () => {
  it("pubblica il nuovo sito statico alla radice (index.html + assets/) con tutte le risorse esistenti e rimuove i file Groovy del 2015", () => {
    const indexRadice = resolve(radiceRepo, "index.html");
    const assetsRadice = resolve(radiceRepo, "assets");
    expect(existsSync(indexRadice)).toBe(true);
    expect(existsSync(assetsRadice)).toBe(true);

    const html = readFileSync(indexRadice, "utf8");
    expect(html).toContain('lang="it"');
    expect(html).toContain("sito-calvino");

    // Tutti i riferimenti relativi ./assets/... in index.html esistono realmente su disco
    const riferimenti = [...html.matchAll(/\.\/assets\/[A-Za-z0-9_.-]+/g)].map((m) => m[0]);
    expect(riferimenti.length).toBeGreaterThanOrEqual(3);
    for (const rif of riferimenti) {
      expect(existsSync(resolve(radiceRepo, rif)), `Asset mancante: ${rif}`).toBe(true);
    }

    // Verifica presenza logo PNG e chunk asincrono p5.min
    const fileAssets = readdirSync(assetsRadice);
    expect(fileAssets.some((f) => f.startsWith("calvino-icona-") && f.endsWith(".png"))).toBe(
      true,
    );
    expect(fileAssets.some((f) => f.startsWith("p5.min-") && f.endsWith(".js"))).toBe(true);

    // I file obsoleti della versione Groovy del 2015 sono stati sostituiti
    for (const obsoleto of PERCORSI_OBSOLETI_GROOVY_2015) {
      expect(
        existsSync(resolve(radiceRepo, obsoleto)),
        `File obsoleto ancora presente: ${obsoleto}`,
      ).toBe(false);
    }
  });

  it("consuma direttamente @calvino/nucleo senza duplicare moduli dell'interprete né importare Node.js", () => {
    const fileSorgenti = elencaFileTs(dirWebSrc);
    expect(fileSorgenti.length).toBeGreaterThan(0);

    let importaNucleo = false;
    for (const percorso of fileSorgenti) {
      const contenuto = readFileSync(percorso, "utf8");
      if (contenuto.includes('from "@calvino/nucleo"')) {
        importaNucleo = true;
      }
      expect(contenuto, `Import diretto non consentito in ${percorso}`).not.toMatch(
        /from\s+["']\.\.\/.*nucleo\/src/,
      );
      expect(contenuto, `Dipendenza Node.js in ${percorso}`).not.toMatch(/from\s+["']node:/);
    }

    expect(importaNucleo).toBe(true);
  });

  it("dichiara esclusivamente @calvino/nucleo e p5 nelle dependencies di @calvino/web e nessuna dipendenza in @calvino/nucleo", () => {
    const pkgWeb = JSON.parse(
      readFileSync(resolve(dirTest, "../package.json"), "utf8"),
    ) as { dependencies?: Record<string, string> };
    const pkgNucleo = JSON.parse(
      readFileSync(resolve(dirTest, "../../nucleo/package.json"), "utf8"),
    ) as { dependencies?: Record<string, string> };

    expect(Object.keys(pkgWeb.dependencies ?? {}).sort()).toEqual(["@calvino/nucleo", "p5"]);
    expect(Object.keys(pkgNucleo.dependencies ?? {})).toEqual([]);
  });
});
