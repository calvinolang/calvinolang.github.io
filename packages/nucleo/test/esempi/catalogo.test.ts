import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  CATALOGO_ESEMPI,
  CATEGORIE_ESEMPI,
  creaDriverAgentiRegistratore,
  creaDriverGraficoRegistratore,
  elencaEsempi,
  esegui,
  formattaCatalogoEsempiTesto,
  formattaSchedaEsempioTesto,
  suggerisciCategoriaEsempi,
  suggerisciEsempio,
  trovaCategoriaEsempi,
  trovaEsempio,
} from "../../src/index.js";

const dirTest = fileURLToPath(new URL(".", import.meta.url));
const radiceRepo = resolve(dirTest, "../../../..");
const dirEsempiDisco = resolve(radiceRepo, "esempi");

function raccogliFileCalvino(dir: string): string[] {
  const risultati: string[] = [];
  for (const voce of readdirSync(dir)) {
    const completo = join(dir, voce);
    if (statSync(completo).isDirectory()) {
      risultati.push(...raccogliFileCalvino(completo));
    } else if (completo.endsWith(".calvino")) {
      risultati.push(relative(radiceRepo, completo).replace(/\\/g, "/"));
    }
  }
  return risultati.sort();
}

describe("Raccolta ufficiale di esempi didattici e Cosmicomiche (Tappa 5 / Principi I, V, VI)", () => {
  it("rispetta i requisiti quantitativi e di copertura su categorie, livelli e modalità (SC-001, SC-002)", () => {
    expect(CATEGORIE_ESEMPI).toHaveLength(5);
    expect(CATALOGO_ESEMPI.length).toBeGreaterThanOrEqual(17);

    expect(elencaEsempi("matematica").length).toBeGreaterThanOrEqual(3);
    expect(elencaEsempi("informatica").length).toBeGreaterThanOrEqual(3);
    expect(elencaEsempi("fisica").length).toBeGreaterThanOrEqual(3);
    expect(elencaEsempi("biologia").length).toBeGreaterThanOrEqual(3);
    expect(elencaEsempi("cosmicomiche").length).toBeGreaterThanOrEqual(5);

    const modalita = new Set(CATALOGO_ESEMPI.map((e) => e.modalita));
    const livelli = new Set(CATALOGO_ESEMPI.map((e) => e.livello));
    expect([...modalita].sort()).toEqual(["agenti", "grafica", "testo"]);
    expect([...livelli].sort()).toEqual(["avanzato", "base", "intermedio"]);
  });

  it("garantisce parità byte-per-byte tra i file .calvino su disco e CATALOGO_ESEMPI", () => {
    const suDisco = raccogliFileCalvino(dirEsempiDisco);
    const nelCatalogo = CATALOGO_ESEMPI.map((e) => e.percorsoFile).sort();
    expect(suDisco).toEqual(nelCatalogo);

    for (const esempio of CATALOGO_ESEMPI) {
      const contenutoDisco = readFileSync(
        resolve(radiceRepo, esempio.percorsoFile),
        "utf8",
      ).replace(/\r\n/g, "\n");
      expect(esempio.sorgente, `Deriva su ${esempio.percorsoFile}`).toBe(contenutoDisco);
    }
  });

  it("supporta ricerca normalizzata e suggerimenti in italiano su errori di battitura", () => {
    expect(trovaCategoriaEsempi("  COSMICOMICHE ")?.id).toBe("cosmicomiche");
    expect(trovaEsempio("  Fibonacci ")?.id).toBe("fibonacci");
    expect(suggerisciEsempio("spirlae")).toBe("spirale_logaritmica");
    expect(suggerisciCategoriaEsempi("matematca")).toBe("matematica");

    const testo = formattaCatalogoEsempiTesto("cosmicomiche");
    expect(testo).toContain("Cosmicomiche");
    expect(testo).toContain("spirale_logaritmica");
  });

  it("supera l'audit di italianità (Principio I) e diritto d'autore (Principio VI)", () => {
    for (const esempio of CATALOGO_ESEMPI) {
      if (esempio.categoria === "cosmicomiche") {
        expect(esempio.riferimento, `Manca riferimento su ${esempio.id}`).toBeDefined();
        expect(esempio.riferimento?.racconto.length).toBeGreaterThan(2);
        expect(esempio.riferimento?.libro).toContain("Tutte le cosmicomiche");
        expect(esempio.riferimento?.ideaScientifica.length).toBeGreaterThan(20);
      } else {
        expect(esempio.riferimento).toBeUndefined();
      }

      const scheda = formattaSchedaEsempioTesto(esempio);
      const testoAudit = `${scheda}\n${esempio.sorgente}`;

      // Nessuna formula di affiliazione/patrocinio o nome di personaggio/brano delle opere
      expect(testoAudit).not.toMatch(
        /\b(Qfwfq|patrocinio|approvato dagli eredi|Mondadori|Einaudi)\b/i,
      );
      // Nessun costrutto OOP vietato (Principio II)
      expect(esempio.sorgente).not.toMatch(/\b(class|new|this|extends)\b/);
      // Nessun gergo inglese di UI esposto nella scheda
      expect(scheda).not.toMatch(/\b(Run|Load|Save|Example|Category|Error|Warning)\b/);
    }
  });

  for (const esempio of CATALOGO_ESEMPI) {
    it(`esegue in modo deterministico '${esempio.categoria}/${esempio.id}' con output identico a .atteso.txt`, () => {
      const percorsoAtteso = resolve(
        radiceRepo,
        esempio.percorsoFile.replace(/\.calvino$/, ".atteso.txt"),
      );
      const atteso = readFileSync(percorsoAtteso, "utf8").replace(/\r\n/g, "\n").trim();

      const driverGrafico1 = creaDriverGraficoRegistratore();
      const driverAgenti1 = creaDriverAgentiRegistratore();
      const r1 = esegui(esempio.sorgente, {
        origine: esempio.percorsoFile,
        driverGrafico: driverGrafico1,
        driverAgenti: driverAgenti1,
      });

      const driverGrafico2 = creaDriverGraficoRegistratore();
      const driverAgenti2 = creaDriverAgentiRegistratore();
      const r2 = esegui(esempio.sorgente, {
        origine: esempio.percorsoFile,
        driverGrafico: driverGrafico2,
        driverAgenti: driverAgenti2,
      });

      expect(r1.successo, `Errori in ${esempio.id}: ${JSON.stringify(r1.errori)}`).toBe(true);
      expect(r2.successo).toBe(true);
      expect(r1.stampe.join("\n").trim()).toBe(atteso);
      expect(r2.stampe.join("\n").trim()).toBe(atteso);

      if (esempio.modalita === "grafica") {
        expect(driverGrafico1.haCreatoTela()).toBe(true);
      }
      if (esempio.modalita === "agenti") {
        expect(driverAgenti1.haCreatoMondo()).toBe(true);
      }
    });
  }
});
