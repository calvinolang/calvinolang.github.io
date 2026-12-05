import { basename } from "node:path";
import { VERSIONE_CALVINO } from "@calvino/nucleo";
import type { TipoVoceAssistenza } from "./catalogoAssistenza.js";
import { calcolaCompletamenti } from "./completamento.js";
import { analizzaDocumentoCalvino, type SegnalazioneEditor } from "./diagnostica.js";
import { eseguiDocumentoCalvino } from "./esecutore.js";
import { creaVociQuickPickEsempi, ottieniEsempioPerId } from "./esempi.js";
import { calcolaHover } from "./hover.js";
import type {
  ApiVscode,
  ContestoEstensioneVscode,
  DiagnosticaVscode,
  DocumentoTestoVscode,
} from "./tipiVscode.js";

export interface OpzioniAttivazione {
  readonly ritardoDebounceMs?: number;
}

const ID_LINGUAGGIO_CALVINO = "calvino";
const DEBOUNCE_PREDEFINITO_MS = 250;

function eDocumentoCalvino(doc: DocumentoTestoVscode | undefined): doc is DocumentoTestoVscode {
  return Boolean(doc && doc.languageId === ID_LINGUAGGIO_CALVINO);
}

function nomeOrigineDocumento(doc: DocumentoTestoVscode): string {
  if (doc.isUntitled) {
    return "senza_titolo.calvino";
  }
  return basename(doc.fileName) || "documento.calvino";
}

function mappaTipoCompletamento(tipo: TipoVoceAssistenza, api: ApiVscode): number {
  switch (tipo) {
    case "parolaChiave":
      return api.CompletionItemKind.Keyword;
    case "tipo":
      return api.CompletionItemKind.TypeParameter;
    case "funzioneGlobale":
      return api.CompletionItemKind.Function;
    case "libreria":
      return api.CompletionItemKind.Module;
    case "membro":
      return api.CompletionItemKind.Method;
    case "costante":
      return api.CompletionItemKind.Constant;
    case "colore":
      return api.CompletionItemKind.Color;
  }
}

function convertiInDiagnosticaVscode(
  s: SegnalazioneEditor,
  api: ApiVscode,
): DiagnosticaVscode {
  const intervallo = new api.Range(
    s.rigaInizio,
    s.colonnaInizio,
    s.rigaFine,
    s.colonnaFine,
  );
  const diag = new api.Diagnostic(
    intervallo,
    s.messaggio,
    api.DiagnosticSeverity.Error,
  );
  diag.source = s.sorgente;
  diag.code = s.codice;
  return diag;
}

export function attivaEstensione(
  contesto: ContestoEstensioneVscode,
  api: ApiVscode,
  opzioni: OpzioniAttivazione = {},
): void {
  const ritardoMs = opzioni.ritardoDebounceMs ?? DEBOUNCE_PREDEFINITO_MS;
  const collezione = api.languages.createDiagnosticCollection(ID_LINGUAGGIO_CALVINO);
  const canaleOutput = api.window.createOutputChannel("Calvino");
  const timerPerUri = new Map<string, ReturnType<typeof setTimeout>>();

  const annullaTimer = (chiaveUri: string): void => {
    const esistente = timerPerUri.get(chiaveUri);
    if (esistente !== undefined) {
      clearTimeout(esistente);
      timerPerUri.delete(chiaveUri);
    }
  };

  const aggiornaDiagnostica = (doc: DocumentoTestoVscode): readonly SegnalazioneEditor[] => {
    if (!eDocumentoCalvino(doc)) {
      return [];
    }
    const segnalazioni = analizzaDocumentoCalvino(
      doc.getText(),
      nomeOrigineDocumento(doc),
    );
    collezione.set(
      doc.uri,
      segnalazioni.map((s) => convertiInDiagnosticaVscode(s, api)),
    );
    return segnalazioni;
  };

  const pianificaDiagnostica = (doc: DocumentoTestoVscode): void => {
    if (!eDocumentoCalvino(doc)) return;
    const chiave = doc.uri.toString();
    annullaTimer(chiave);
    const handle = setTimeout(() => {
      timerPerUri.delete(chiave);
      aggiornaDiagnostica(doc);
    }, ritardoMs);
    timerPerUri.set(chiave, handle);
  };

  // Analisi iniziale dei documenti .calvino già aperti
  for (const doc of api.workspace.textDocuments) {
    if (eDocumentoCalvino(doc)) {
      aggiornaDiagnostica(doc);
    }
  }

  const subApertura = api.workspace.onDidOpenTextDocument((doc) => {
    aggiornaDiagnostica(doc);
  });

  const subModifica = api.workspace.onDidChangeTextDocument((ev) => {
    pianificaDiagnostica(ev.document);
  });

  const subSalvataggio = api.workspace.onDidSaveTextDocument((doc) => {
    annullaTimer(doc.uri.toString());
    aggiornaDiagnostica(doc);
  });

  const subChiusura = api.workspace.onDidCloseTextDocument((doc) => {
    const chiave = doc.uri.toString();
    annullaTimer(chiave);
    collezione.delete(doc.uri);
  });

  const subCompletamento = api.languages.registerCompletionItemProvider(
    ID_LINGUAGGIO_CALVINO,
    {
      provideCompletionItems(doc, pos) {
        const voci = calcolaCompletamenti(doc.getText(), pos.line, pos.character);
        return voci.map((v) => {
          const item = new api.CompletionItem(
            v.nome,
            mappaTipoCompletamento(v.tipo, api),
          );
          item.detail = v.firma;
          item.documentation = new api.MarkdownString(v.descrizione);
          if (v.inserimento) {
            item.insertText = new api.SnippetString(v.inserimento);
          }
          return item;
        });
      },
    },
    ".",
    '"',
    "'",
  );

  const subHover = api.languages.registerHoverProvider(ID_LINGUAGGIO_CALVINO, {
    provideHover(doc, pos) {
      const scheda = calcolaHover(doc.getText(), pos.line, pos.character);
      if (!scheda) return null;
      return new api.Hover(new api.MarkdownString(scheda.contenutoMarkdown));
    },
  });

  const cmdEsegui = api.commands.registerCommand("calvino.eseguiFile", () => {
    const editor = api.window.activeTextEditor;
    if (!eDocumentoCalvino(editor?.document)) {
      void api.window.showWarningMessage(
        "Apri un file Calvino (.calvino) prima di eseguire il comando.",
      );
      return;
    }

    const doc = editor.document;
    const origine = nomeOrigineDocumento(doc);
    annullaTimer(doc.uri.toString());
    aggiornaDiagnostica(doc);

    canaleOutput.clear();
    canaleOutput.appendLine(`Calvino ${VERSIONE_CALVINO} — Esecuzione di ${origine}`);
    canaleOutput.appendLine("─".repeat(48));

    const esito = eseguiDocumentoCalvino(doc.getText(), origine);
    for (const riga of esito.righeOutput) {
      canaleOutput.appendLine(riga);
    }

    if (!esito.successo) {
      for (const errore of esito.erroriFormattati) {
        canaleOutput.appendLine(errore);
      }
      canaleOutput.appendLine("─".repeat(48));
      canaleOutput.appendLine("Esecuzione interrotta a causa di errori.");
    } else {
      if (esito.righeOutput.length === 0) {
        canaleOutput.appendLine("(Nessun output stampato)");
      }
      canaleOutput.appendLine("─".repeat(48));
      canaleOutput.appendLine("Esecuzione completata con successo.");
    }

    canaleOutput.show(true);
  });

  const cmdVerifica = api.commands.registerCommand("calvino.verificaFile", () => {
    const editor = api.window.activeTextEditor;
    if (!eDocumentoCalvino(editor?.document)) {
      void api.window.showWarningMessage(
        "Apri un file Calvino (.calvino) prima di eseguire la verifica.",
      );
      return;
    }

    const doc = editor.document;
    annullaTimer(doc.uri.toString());
    const segnalazioni = aggiornaDiagnostica(doc);

    if (segnalazioni.length === 0) {
      void api.window.showInformationMessage(
        `Verifica completata: nessun errore trovato in ${nomeOrigineDocumento(doc)}.`,
      );
    } else {
      const etichetta =
        segnalazioni.length === 1 ? "1 errore trovato" : `${segnalazioni.length} errori trovati`;
      void api.window.showWarningMessage(
        `Verifica completata: ${etichetta} in ${nomeOrigineDocumento(doc)}. Controlla il pannello Problemi.`,
      );
    }
  });

  const cmdApriEsempio = api.commands.registerCommand("calvino.apriEsempio", async () => {
    const voci = creaVociQuickPickEsempi();
    const scelta = await api.window.showQuickPick(voci, {
      placeHolder: "Scegli un esempio Calvino da aprire (Matematica, Informatica, Fisica, Biologia, Cosmicomiche)",
      matchOnDescription: true,
      matchOnDetail: true,
    });
    if (!scelta) return;

    const esempio = ottieniEsempioPerId(scelta.id);
    if (!esempio) return;

    const doc = await api.workspace.openTextDocument({
      language: ID_LINGUAGGIO_CALVINO,
      content: esempio.sorgente,
    });
    await api.window.showTextDocument(doc);
  });

  const rilasciaTimer = {
    dispose(): void {
      for (const handle of timerPerUri.values()) {
        clearTimeout(handle);
      }
      timerPerUri.clear();
    },
  };

  contesto.subscriptions.push(
    collezione,
    canaleOutput,
    rilasciaTimer,
    subApertura,
    subModifica,
    subSalvataggio,
    subChiusura,
    subCompletamento,
    subHover,
    cmdEsegui,
    cmdVerifica,
    cmdApriEsempio,
  );
}
