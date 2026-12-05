import { describe, expect, it } from "vitest";
import {
  attivaEstensione,
  type ApiVscode,
  type ContestoEstensioneVscode,
  type DiagnosticaVscode,
  type DocumentoTestoVscode,
  type EditorTestoVscode,
  type EventoModificaDocumentoVscode,
  type UriVscode,
} from "../src/index.js";

function creaUri(percorso: string): UriVscode {
  return {
    fsPath: percorso,
    toString: () => `file://${percorso}`,
  };
}

function creaDocumento(
  percorso: string,
  testoIniziale: string,
  languageId = "calvino",
  isUntitled = false,
): DocumentoTestoVscode & { impostaTesto(nuovo: string): void } {
  let testo = testoIniziale;
  return {
    uri: creaUri(percorso),
    fileName: percorso,
    languageId,
    isUntitled,
    getText: () => testo,
    impostaTesto(nuovo: string) {
      testo = nuovo;
    },
  };
}

function creaHostVscodeFittizio(docIniziali: DocumentoTestoVscode[] = []) {
  const diagnostiche = new Map<string, readonly DiagnosticaVscode[]>();
  const righeOutput: string[] = [];
  const messaggiInfo: string[] = [];
  const messaggiAvviso: string[] = [];
  const comandi = new Map<string, () => Promise<void> | void>();
  const documentiAperti: DocumentoTestoVscode[] = [...docIniziali];

  let listenerApri: ((d: DocumentoTestoVscode) => void) | undefined;
  let listenerModifica: ((e: EventoModificaDocumentoVscode) => void) | undefined;
  let listenerSalva: ((d: DocumentoTestoVscode) => void) | undefined;
  let listenerChiudi: ((d: DocumentoTestoVscode) => void) | undefined;
  let editorAttivo: EditorTestoVscode | undefined =
    docIniziali[0] ? { document: docIniziali[0] } : undefined;
  let prossimaSceltaQuickPickId: string | undefined;

  const api: ApiVscode = {
    DiagnosticSeverity: { Error: 0, Warning: 1, Information: 2, Hint: 3 },
    CompletionItemKind: {
      Keyword: 13,
      Function: 2,
      Method: 1,
      Module: 8,
      TypeParameter: 24,
      Constant: 20,
      Color: 15,
    },
    Range: class {
      readonly start;
      readonly end;
      constructor(r1: number, c1: number, r2: number, c2: number) {
        this.start = { line: r1, character: c1 };
        this.end = { line: r2, character: c2 };
      }
    },
    Diagnostic: class {
      readonly range;
      readonly message;
      readonly severity;
      source?: string;
      code?: string;
      constructor(range: { start: { line: number; character: number }; end: { line: number; character: number } }, message: string, severity = 0) {
        this.range = range;
        this.message = message;
        this.severity = severity;
      }
    },
    MarkdownString: class {
      readonly value;
      constructor(v: string) {
        this.value = v;
      }
    },
    SnippetString: class {
      readonly value;
      constructor(v: string) {
        this.value = v;
      }
    },
    CompletionItem: class {
      readonly label;
      readonly kind;
      detail?: string;
      documentation?: unknown;
      insertText?: unknown;
      constructor(label: string, kind = 0) {
        this.label = label;
        this.kind = kind;
      }
    },
    Hover: class {
      readonly contents;
      constructor(c: unknown) {
        this.contents = c;
      }
    },
    languages: {
      createDiagnosticCollection() {
        return {
          set(uri, diags) {
            diagnostiche.set(uri.toString(), diags);
          },
          delete(uri) {
            diagnostiche.delete(uri.toString());
          },
          clear() {
            diagnostiche.clear();
          },
          dispose() {
            diagnostiche.clear();
          },
        };
      },
      registerCompletionItemProvider() {
        return { dispose() {} };
      },
      registerHoverProvider() {
        return { dispose() {} };
      },
    },
    workspace: {
      get textDocuments() {
        return documentiAperti;
      },
      onDidOpenTextDocument(fn) {
        listenerApri = fn;
        return { dispose() {} };
      },
      onDidChangeTextDocument(fn) {
        listenerModifica = fn;
        return { dispose() {} };
      },
      onDidSaveTextDocument(fn) {
        listenerSalva = fn;
        return { dispose() {} };
      },
      onDidCloseTextDocument(fn) {
        listenerChiudi = fn;
        return { dispose() {} };
      },
      async openTextDocument(opzioni) {
        const nuovo = creaDocumento(
          `senza_titolo_${documentiAperti.length + 1}.calvino`,
          opzioni.content,
          opzioni.language,
          true,
        );
        documentiAperti.push(nuovo);
        listenerApri?.(nuovo);
        return nuovo;
      },
    },
    window: {
      get activeTextEditor() {
        return editorAttivo;
      },
      createOutputChannel() {
        return {
          clear() {
            righeOutput.length = 0;
          },
          appendLine(r) {
            righeOutput.push(r);
          },
          show() {},
          dispose() {},
        };
      },
      showInformationMessage(m) {
        messaggiInfo.push(m);
      },
      showWarningMessage(m) {
        messaggiAvviso.push(m);
      },
      async showQuickPick(voci) {
        if (!prossimaSceltaQuickPickId) return undefined;
        return voci.find((v) => v.id === prossimaSceltaQuickPickId);
      },
      async showTextDocument(doc) {
        editorAttivo = { document: doc };
      },
    },
    commands: {
      registerCommand(id, cb) {
        comandi.set(id, cb);
        return { dispose() {} };
      },
    },
  };

  return {
    api,
    diagnostiche,
    righeOutput,
    messaggiInfo,
    messaggiAvviso,
    comandi,
    documentiAperti,
    impostaEditorAttivo(doc: DocumentoTestoVscode | undefined) {
      editorAttivo = doc ? { document: doc } : undefined;
    },
    impostaProssimaScelta(id: string | undefined) {
      prossimaSceltaQuickPickId = id;
    },
    simulaModifica(doc: DocumentoTestoVscode) {
      listenerModifica?.({ document: doc });
    },
    simulaSalvataggio(doc: DocumentoTestoVscode) {
      listenerSalva?.(doc);
    },
    simulaChiusura(doc: DocumentoTestoVscode) {
      listenerChiudi?.(doc);
    },
  };
}

describe("Integrazione attivazione estensione VS Code (US2, US4)", () => {
  it("aggiorna e ripulisce le diagnostiche su apertura, modifica debounced, salvataggio e chiusura", async () => {
    const doc = creaDocumento("/tmp/demo.calvino", 'costante n: numero = "testo"');
    const host = creaHostVscodeFittizio([doc]);
    const contesto: ContestoEstensioneVscode = { subscriptions: [] };

    attivaEstensione(contesto, host.api, { ritardoDebounceMs: 20 });

    // Errore rilevato subito all'attivazione
    expect(host.diagnostiche.get(doc.uri.toString())?.length).toBe(1);

    // Correzione con debounce -> diagnostica scompare
    doc.impostaTesto("costante n: numero = 42\n");
    host.simulaModifica(doc);
    await new Promise((r) => setTimeout(r, 45));
    expect(host.diagnostiche.get(doc.uri.toString())).toEqual([]);

    // Errore su salvataggio -> verifica immediata
    doc.impostaTesto("costante k = 1\nk = 2\n");
    host.simulaSalvataggio(doc);
    expect(host.diagnostiche.get(doc.uri.toString())?.length).toBe(1);

    // Chiusura -> rimozione diagnostica
    host.simulaChiusura(doc);
    expect(host.diagnostiche.has(doc.uri.toString())).toBe(false);

    for (const sub of contesto.subscriptions) sub.dispose();
  });

  it("gestisce i 3 comandi (eseguiFile, verificaFile, apriEsempio) e avvisi su file non Calvino", async () => {
    const docValido = creaDocumento("/tmp/saluto.calvino", 'stampa("Benvenuto in Calvino")');
    const docAltro = creaDocumento("/tmp/note.txt", "ciao", "plaintext");
    const host = creaHostVscodeFittizio([docValido]);
    const contesto: ContestoEstensioneVscode = { subscriptions: [] };

    attivaEstensione(contesto, host.api, { ritardoDebounceMs: 10 });

    // Esecuzione file valido
    await host.comandi.get("calvino.eseguiFile")?.();
    expect(host.righeOutput.some((r) => r.includes("Benvenuto in Calvino"))).toBe(true);
    expect(host.righeOutput.some((r) => r.includes("Esecuzione completata con successo."))).toBe(
      true,
    );

    // Verifica file valido
    await host.comandi.get("calvino.verificaFile")?.();
    expect(host.messaggiInfo.some((m) => m.includes("nessun errore trovato"))).toBe(true);

    // File non Calvino -> avviso in italiano
    host.impostaEditorAttivo(docAltro);
    await host.comandi.get("calvino.eseguiFile")?.();
    expect(host.messaggiAvviso.some((m) => m.includes("Apri un file Calvino"))).toBe(true);

    // Apri esempio dal catalogo (Cosmicomiche) ed eseguilo subito senza salvare!
    host.impostaProssimaScelta("tutto_in_un_punto");
    await host.comandi.get("calvino.apriEsempio")?.();
    expect(host.api.window.activeTextEditor?.document.languageId).toBe("calvino");
    expect(host.api.window.activeTextEditor?.document.isUntitled).toBe(true);
    expect(host.api.window.activeTextEditor?.document.getText()).toContain("Agenti.creaMondo");

    await host.comandi.get("calvino.eseguiFile")?.();
    expect(host.righeOutput.some((r) => r.includes("Raggio medio dal punto iniziale:"))).toBe(true);
    expect(host.righeOutput.some((r) => r.includes("console web di Calvino"))).toBe(true);

    for (const sub of contesto.subscriptions) sub.dispose();
  });
});
