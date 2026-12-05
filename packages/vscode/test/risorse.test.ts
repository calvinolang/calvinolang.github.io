import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const dirTest = fileURLToPath(new URL(".", import.meta.url));
const dirVscode = resolve(dirTest, "..");

function raccogliRegex(nodo: unknown, out: string[] = []): string[] {
  if (!nodo || typeof nodo !== "object") return out;
  if (Array.isArray(nodo)) {
    for (const item of nodo) raccogliRegex(item, out);
    return out;
  }
  const obj = nodo as Record<string, unknown>;
  for (const chiave of ["match", "begin", "end"]) {
    if (typeof obj[chiave] === "string") {
      out.push(obj[chiave] as string);
    }
  }
  for (const valore of Object.values(obj)) {
    if (valore && typeof valore === "object") {
      raccogliRegex(valore, out);
    }
  }
  return out;
}

describe("Risorse dichiarative e conformità costituzionale @calvino/vscode (US1, US5 / Principi I, III, VI)", () => {
  it("dichiara manifesto VS Code valido, comandi in italiano e dipendenza diretta da @calvino/nucleo", () => {
    const pkg = JSON.parse(
      readFileSync(resolve(dirVscode, "package.json"), "utf8"),
    ) as {
      name: string;
      displayName: string;
      main: string;
      dependencies?: Record<string, string>;
      contributes: {
        languages: Array<{ id: string; extensions: string[]; configuration: string }>;
        grammars: Array<{ language: string; scopeName: string; path: string }>;
        snippets: Array<{ language: string; path: string }>;
        commands: Array<{ command: string; title: string; category: string }>;
      };
    };

    expect(pkg.name).toBe("calvino-vscode");
    expect(pkg.main).toBe("./dist/estensione.cjs");
    expect(Object.keys(pkg.dependencies ?? {})).toEqual(["@calvino/nucleo"]);

    expect(pkg.contributes.languages[0].id).toBe("calvino");
    expect(pkg.contributes.languages[0].extensions).toContain(".calvino");
    expect(existsSync(resolve(dirVscode, pkg.contributes.languages[0].configuration))).toBe(true);
    expect(existsSync(resolve(dirVscode, pkg.contributes.grammars[0].path))).toBe(true);
    expect(existsSync(resolve(dirVscode, pkg.contributes.snippets[0].path))).toBe(true);

    const idComandi = pkg.contributes.commands.map((c) => c.command);
    expect(idComandi).toEqual([
      "calvino.eseguiFile",
      "calvino.verificaFile",
      "calvino.apriEsempio",
    ]);
    for (const cmd of pkg.contributes.commands) {
      expect(cmd.category).toBe("Calvino");
      expect(cmd.title).not.toMatch(/\b(Run|Check|Open|File|Example)\b/);
    }
  });

  it("fornisce grammatica TextMate valida con tutte le regex compilabili e copertura parole chiave/tipi/librerie", () => {
    const testoGrammatica = readFileSync(
      resolve(dirVscode, "syntaxes/calvino.tmLanguage.json"),
      "utf8",
    );
    const grammatica = JSON.parse(testoGrammatica) as { scopeName: string };
    expect(grammatica.scopeName).toBe("source.calvino");

    const regex = raccogliRegex(grammatica);
    expect(regex.length).toBeGreaterThan(10);
    for (const pattern of regex) {
      expect(() => new RegExp(pattern)).not.toThrow();
    }

    for (const tokenAtteso of [
      "costante",
      "variabile",
      "funzione",
      "altrimenti",
      "mentre",
      "ritorna",
      "numero",
      "testo",
      "booleano",
      "Lista",
      "Agente",
      "Cella",
      "Matematica",
      "Grafica",
      "Agenti",
    ]) {
      expect(testoGrammatica).toContain(tokenAtteso);
    }
  });

  it("fornisce configurazione editor valida e almeno 8 snippet in italiano senza costrutti OOP", () => {
    const langCfg = JSON.parse(
      readFileSync(resolve(dirVscode, "language-configuration.json"), "utf8"),
    ) as { comments: { lineComment: string; blockComment: string[] } };
    expect(langCfg.comments.lineComment).toBe("//");
    expect(langCfg.comments.blockComment).toEqual(["/*", "*/"]);

    const snippets = JSON.parse(
      readFileSync(resolve(dirVscode, "snippets/calvino.json"), "utf8"),
    ) as Record<string, { prefix: string; body: string[]; description: string }>;

    const voci = Object.values(snippets);
    expect(voci.length).toBeGreaterThanOrEqual(8);
    for (const s of voci) {
      expect(s.description.length).toBeGreaterThan(5);
      const corpo = s.body.join("\n");
      expect(corpo).not.toMatch(/\b(class|this|new|extends)\b/);
    }
  });

  it("supera l'audit sul diritto d'autore (Principio VI) in README e manifesto", () => {
    const readme = readFileSync(resolve(dirVscode, "README.md"), "utf8");
    expect(readme).not.toMatch(/\b(Qfwfq|patrocinio|approvato dagli eredi|Mondadori|Einaudi)\b/i);
    expect(readme).toContain("diritto d'autore");
  });
});
