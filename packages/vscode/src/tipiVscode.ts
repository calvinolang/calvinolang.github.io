export interface OggettoRilasciabileVscode {
  dispose(): void;
}

export interface UriVscode {
  readonly fsPath: string;
  toString(): string;
}

export interface PosizioneVscode {
  readonly line: number;
  readonly character: number;
}

export interface IntervalloVscode {
  readonly start: PosizioneVscode;
  readonly end: PosizioneVscode;
}

export interface DocumentoTestoVscode {
  readonly uri: UriVscode;
  readonly fileName: string;
  readonly languageId: string;
  readonly isUntitled: boolean;
  getText(): string;
}

export interface EditorTestoVscode {
  readonly document: DocumentoTestoVscode;
}

export interface DiagnosticaVscode {
  readonly range: IntervalloVscode;
  readonly message: string;
  readonly severity: number;
  source?: string;
  code?: string;
}

export interface CollezioneDiagnosticaVscode extends OggettoRilasciabileVscode {
  set(uri: UriVscode, diagnostics: readonly DiagnosticaVscode[]): void;
  delete(uri: UriVscode): void;
  clear(): void;
}

export interface CanaleOutputVscode extends OggettoRilasciabileVscode {
  clear(): void;
  appendLine(valore: string): void;
  show(preserveFocus?: boolean): void;
}

export interface ContestoEstensioneVscode {
  readonly subscriptions: OggettoRilasciabileVscode[];
}

export interface EventoModificaDocumentoVscode {
  readonly document: DocumentoTestoVscode;
}

export interface VoceQuickPickVscode {
  readonly label: string;
  readonly description?: string;
  readonly detail?: string;
  readonly id?: string;
}

export interface ElementoCompletamentoVscode {
  readonly label: string;
  readonly kind: number;
  detail?: string;
  documentation?: unknown;
  insertText?: unknown;
}

export interface ApiVscode {
  readonly DiagnosticSeverity: {
    readonly Error: number;
    readonly Warning: number;
    readonly Information: number;
    readonly Hint: number;
  };
  readonly CompletionItemKind: {
    readonly Keyword: number;
    readonly Function: number;
    readonly Method: number;
    readonly Module: number;
    readonly TypeParameter: number;
    readonly Constant: number;
    readonly Color: number;
  };
  readonly Range: new (
    rigaInizio: number,
    colInizio: number,
    rigaFine: number,
    colFine: number,
  ) => IntervalloVscode;
  readonly Diagnostic: new (
    range: IntervalloVscode,
    message: string,
    severity?: number,
  ) => DiagnosticaVscode;
  readonly MarkdownString: new (valore: string) => unknown;
  readonly SnippetString: new (valore: string) => unknown;
  readonly CompletionItem: new (
    label: string,
    kind?: number,
  ) => ElementoCompletamentoVscode;
  readonly Hover: new (contenuti: unknown) => unknown;
  readonly languages: {
    createDiagnosticCollection(nome: string): CollezioneDiagnosticaVscode;
    registerCompletionItemProvider(
      selettore: string,
      provider: {
        provideCompletionItems(
          doc: DocumentoTestoVscode,
          pos: PosizioneVscode,
        ): ElementoCompletamentoVscode[];
      },
      ...triggerChars: string[]
    ): OggettoRilasciabileVscode;
    registerHoverProvider(
      selettore: string,
      provider: {
        provideHover(
          doc: DocumentoTestoVscode,
          pos: PosizioneVscode,
        ): unknown | null;
      },
    ): OggettoRilasciabileVscode;
  };
  readonly workspace: {
    readonly textDocuments: readonly DocumentoTestoVscode[];
    onDidOpenTextDocument(
      listener: (doc: DocumentoTestoVscode) => void,
    ): OggettoRilasciabileVscode;
    onDidChangeTextDocument(
      listener: (ev: EventoModificaDocumentoVscode) => void,
    ): OggettoRilasciabileVscode;
    onDidSaveTextDocument(
      listener: (doc: DocumentoTestoVscode) => void,
    ): OggettoRilasciabileVscode;
    onDidCloseTextDocument(
      listener: (doc: DocumentoTestoVscode) => void,
    ): OggettoRilasciabileVscode;
    openTextDocument(opzioni: {
      language: string;
      content: string;
    }): Promise<DocumentoTestoVscode>;
  };
  readonly window: {
    readonly activeTextEditor?: EditorTestoVscode;
    createOutputChannel(nome: string): CanaleOutputVscode;
    showInformationMessage(messaggio: string): Promise<unknown> | unknown;
    showWarningMessage(messaggio: string): Promise<unknown> | unknown;
    showQuickPick<T extends VoceQuickPickVscode>(
      voci: readonly T[],
      opzioni?: { placeHolder?: string; matchOnDescription?: boolean; matchOnDetail?: boolean },
    ): Promise<T | undefined>;
    showTextDocument(doc: DocumentoTestoVscode): Promise<unknown>;
  };
  readonly commands: {
    registerCommand(
      id: string,
      callback: () => Promise<void> | void,
    ): OggettoRilasciabileVscode;
  };
}
