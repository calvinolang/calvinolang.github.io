import {
  CATEGORIE_ESEMPI,
  elencaEsempi,
  formattaSchedaEsempioTesto,
  formattaValore,
  suggerisciCategoriaEsempi,
  suggerisciEsempio,
  suggerisciSimile,
  trovaCategoriaEsempi,
  trovaEsempio,
  verifica,
  type Diagnostica,
  type SessioneCalvino,
} from "@calvino/nucleo";
import {
  contaRighe,
  etichettaRighe,
  normalizzaNomeFileSalvataggio,
} from "./nomiFile.js";
import {
  componiSorgenteSalvabile,
  creaProgrammaSalvabileVuoto,
  impostaBaseDaFileEseguito,
} from "./programmaSalvabile.js";
import type {
  AdattatoreFile,
  FileAttivo,
  ProgrammaSalvabile,
  VoceTrascrizione,
} from "./tipi.js";

export const COMANDI_WEB_NOTI: readonly string[] = [
  "/aiuto",
  "/esempi",
  "/esempio",
  "/carica",
  "/esegui",
  "/salva",
  "/pulisci",
  "/azzera",
  "/esci",
];

export interface ContestoComandiWeb {
  readonly sessione: SessioneCalvino;
  readonly adattatoreFile: AdattatoreFile;
  ottieniFileAttivo(): FileAttivo | null;
  impostaFileAttivo(file: FileAttivo | null, nuovoCaricamento?: boolean): void;
  ottieniProgrammaSalvabile(): ProgrammaSalvabile;
  impostaProgrammaSalvabile(programma: ProgrammaSalvabile): void;
  emetti(voce: VoceTrascrizione): void;
  pulisciTrascrizione(): void;
  terminaSessione(): void;
}

export function testoAiutoWeb(): string {
  return [
    "Comandi disponibili nella console Calvino:",
    "  /aiuto                Mostra questo elenco di comandi",
    "  /esempi [categoria]   Elenca gli esempi di serie (oppure filtra per categoria)",
    "  /esempio <nome>       Carica ed esegue subito un esempio del catalogo",
    "  /carica               Sceglie dal disco, verifica e imposta un file .calvino attivo",
    "  /esegui               Esegue il file attivo (azzerando lo stato precedente)",
    "  /salva [nome.calvino] Salva il programma della sessione sul tuo computer",
    "  /pulisci              Pulisce la schermata mantenendo variabili e funzioni attive",
    "  /azzera               Azzera completamente la sessione e il file attivo",
    "  /esci                 Termina la sessione corrente in modo ordinato",
    "",
    "Scorciatoie:",
    "  Shift+Invio           Va a capo senza inviare subito il codice",
    "  ↑ / ↓                 Scorre la cronologia dei comandi",
    "  Ctrl+C o Esc          Annulla la riga o il blocco multiriga in corso",
    "  Ctrl+L                Pulisce la schermata come /pulisci",
    "",
    "Esempi rapidi:",
    "  /esempi cosmicomiche",
    "  /esempio spirale_logaritmica",
    "  2 + 2",
  ].join("\n");
}

export function caricaSorgenteVerificato(
  nome: string,
  sorgente: string,
  ctx: ContestoComandiWeb,
): boolean {
  const controllo = verifica(sorgente, nome);
  if (!controllo.valido) {
    for (const err of controllo.errori) {
      ctx.emetti({ tipo: "diagnostica", diagnostica: err });
    }
    return false;
  }

  const normalizzato = sorgente.replace(/\r\n/g, "\n");
  const numeroRighe = contaRighe(normalizzato);
  ctx.impostaFileAttivo(
    {
      nome,
      sorgente: normalizzato,
      numeroRighe,
      sorgenteOriginale: normalizzato,
      modificato: false,
    },
    true,
  );
  ctx.emetti({
    tipo: "successo",
    testo: `File caricato: ${nome} (${etichettaRighe(numeroRighe)}). Digita /esegui per eseguirlo.`,
  });
  return true;
}

export interface EsitoEsecuzioneSorgente {
  readonly successo: boolean;
  readonly errori: readonly Diagnostica[];
  readonly stampe: number;
}

export function eseguiSorgenteFile(
  nome: string,
  sorgente: string,
  ctx: ContestoComandiWeb,
  nuovoCaricamento = false,
): EsitoEsecuzioneSorgente {
  const normalizzato = sorgente.replace(/\r\n/g, "\n");
  let stampe = 0;
  const risultato = ctx.sessione.eseguiFile(normalizzato, {
    origine: nome,
    suStampa: (riga) => {
      stampe += 1;
      ctx.emetti({ tipo: "stampa", testo: riga });
    },
  });

  if (!risultato.successo) {
    for (const err of risultato.errori) {
      ctx.emetti({ tipo: "diagnostica", diagnostica: err });
    }
    return {
      successo: false,
      errori: risultato.errori,
      stampe,
    };
  }

  const precedente = ctx.ottieniFileAttivo();
  const sorgenteOriginale = nuovoCaricamento
    ? normalizzato
    : (precedente?.sorgenteOriginale ?? normalizzato);
  ctx.impostaFileAttivo(
    {
      nome,
      sorgente: normalizzato,
      numeroRighe: contaRighe(normalizzato),
      sorgenteOriginale,
      modificato: !nuovoCaricamento && normalizzato !== sorgenteOriginale,
    },
    nuovoCaricamento,
  );
  ctx.impostaProgrammaSalvabile(impostaBaseDaFileEseguito(normalizzato));

  if (risultato.haValore && risultato.valore) {
    ctx.emetti({
      tipo: "valore",
      testoFormattato: formattaValore(risultato.valore, "console"),
    });
  }

  return {
    successo: true,
    errori: [],
    stampe,
  };
}

export async function eseguiCaricaInterattivo(
  argomento: string,
  ctx: ContestoComandiWeb,
): Promise<void> {
  if (argomento.length > 0) {
    ctx.emetti({
      tipo: "sistema",
      testo:
        "Nel browser occorre selezionare il file dalla finestra di dialogo: scegli il file .calvino dal tuo computer.",
    });
  }

  const esito = await ctx.adattatoreFile.selezionaFile();
  if (esito.stato === "annullato") {
    ctx.emetti({ tipo: "sistema", testo: "Caricamento annullato." });
    return;
  }

  if (esito.stato === "errore") {
    ctx.emetti({
      tipo: "erroreTesto",
      titolo: esito.messaggio,
      suggerimento: esito.suggerimento,
    });
    return;
  }

  caricaSorgenteVerificato(esito.nome, esito.sorgente, ctx);
}

export async function eseguiSalvaInterattivo(
  argomento: string,
  ctx: ContestoComandiWeb,
): Promise<void> {
  const contenuto = componiSorgenteSalvabile(
    ctx.ottieniProgrammaSalvabile(),
    ctx.ottieniFileAttivo(),
  );

  if (contenuto === null) {
    ctx.emetti({
      tipo: "erroreTesto",
      titolo: "Nessun programma da salvare nella sessione corrente.",
      suggerimento:
        "Scrivi del codice Calvino al prompt oppure carica un file con /carica, poi riprova con /salva.",
    });
    return;
  }

  const nomeEsito = normalizzaNomeFileSalvataggio(
    argomento,
    ctx.ottieniFileAttivo()?.nome ?? null,
  );
  if (!nomeEsito.valido) {
    ctx.emetti({
      tipo: "erroreTesto",
      titolo: nomeEsito.messaggio,
      suggerimento: nomeEsito.suggerimento,
    });
    return;
  }

  try {
    await ctx.adattatoreFile.salvaFile(nomeEsito.nome, contenuto);
  } catch {
    ctx.emetti({
      tipo: "erroreTesto",
      titolo: `Impossibile salvare il file '${nomeEsito.nome}'.`,
      suggerimento:
        "Controlla i permessi di scaricamento del browser e riprova con /salva.",
    });
    return;
  }

  const numeroRighe = contaRighe(contenuto);
  ctx.emetti({
    tipo: "successo",
    testo: `Programma salvato: ${nomeEsito.nome} (${etichettaRighe(numeroRighe)}).`,
  });
}

export async function gestisciComandoSlash(
  riga: string,
  ctx: ContestoComandiWeb,
): Promise<void> {
  const pulita = riga.trim();
  const primoSpazio = pulita.search(/\s/);
  const comando = primoSpazio === -1 ? pulita : pulita.slice(0, primoSpazio);
  const argomento = primoSpazio === -1 ? "" : pulita.slice(primoSpazio + 1).trim();

  switch (comando) {
    case "/aiuto":
      ctx.emetti({ tipo: "aiuto", testo: testoAiutoWeb() });
      return;

    case "/esempi": {
      if (argomento.length === 0) {
        ctx.emetti({
          tipo: "catalogoEsempi",
          categoriaFiltro: null,
          esempi: elencaEsempi(),
        });
        return;
      }

      const categoria = trovaCategoriaEsempi(argomento);
      if (!categoria) {
        const simile = suggerisciCategoriaEsempi(argomento);
        const parteSimile = simile ? ` Forse intendevi '${simile}'?` : "";
        const valide = CATEGORIE_ESEMPI.map((c) => c.id).join(", ");
        ctx.emetti({
          tipo: "erroreTesto",
          titolo: `Categoria '${argomento}' non riconosciuta.${parteSimile}`,
          suggerimento: `Scegli una categoria tra: ${valide}.`,
        });
        return;
      }

      ctx.emetti({
        tipo: "catalogoEsempi",
        categoriaFiltro: categoria.id,
        esempi: elencaEsempi(categoria.id),
      });
      return;
    }

    case "/esempio": {
      if (argomento.length === 0) {
        ctx.emetti({
          tipo: "erroreTesto",
          titolo: "Specifica il nome dell'esempio da avviare.",
          suggerimento:
            "Digita /esempi (o clicca Esempi in basso) per vedere l'elenco completo, poi usa /esempio <nome>.",
        });
        return;
      }

      const esempio = trovaEsempio(argomento);
      if (!esempio) {
        const simile = suggerisciEsempio(argomento);
        const parteSimile = simile ? ` Forse intendevi '${simile}'?` : "";
        ctx.emetti({
          tipo: "erroreTesto",
          titolo: `Esempio '${argomento}' non trovato nel catalogo.${parteSimile}`,
          suggerimento:
            "Digita /esempi per consultare tutti gli identificatori disponibili.",
        });
        return;
      }

      ctx.emetti({
        tipo: "sistema",
        testo: formattaSchedaEsempioTesto(esempio),
      });
      eseguiSorgenteFile(`${esempio.id}.calvino`, esempio.sorgente, ctx, true);
      return;
    }

    case "/pulisci":
      ctx.pulisciTrascrizione();
      return;

    case "/azzera":
      ctx.sessione.azzera();
      ctx.impostaFileAttivo(null);
      ctx.impostaProgrammaSalvabile(creaProgrammaSalvabileVuoto());
      ctx.emetti({
        tipo: "successo",
        testo: "Sessione azzerata: variabili, funzioni e file attivo sono stati rimossi.",
      });
      return;

    case "/esci":
      ctx.emetti({ tipo: "sistema", testo: "A presto!" });
      ctx.terminaSessione();
      return;

    case "/carica":
      await eseguiCaricaInterattivo(argomento, ctx);
      return;

    case "/esegui": {
      const fileAttivo = ctx.ottieniFileAttivo();

      if (argomento.length === 0) {
        if (!fileAttivo) {
          ctx.emetti({
            tipo: "erroreTesto",
            titolo: "Nessun file caricato da eseguire.",
            suggerimento:
              "Usa /carica per scegliere un file .calvino dal tuo computer.",
          });
          return;
        }
        eseguiSorgenteFile(fileAttivo.nome, fileAttivo.sorgente, ctx);
        return;
      }

      if (fileAttivo && fileAttivo.nome === argomento) {
        eseguiSorgenteFile(fileAttivo.nome, fileAttivo.sorgente, ctx);
        return;
      }

      ctx.emetti({
        tipo: "sistema",
        testo:
          "Nel browser occorre selezionare il file dalla finestra di dialogo: scegli il file .calvino da eseguire.",
      });
      const esito = await ctx.adattatoreFile.selezionaFile();
      if (esito.stato === "annullato") {
        ctx.emetti({ tipo: "sistema", testo: "Esecuzione annullata." });
        return;
      }
      if (esito.stato === "errore") {
        ctx.emetti({
          tipo: "erroreTesto",
          titolo: esito.messaggio,
          suggerimento: esito.suggerimento,
        });
        return;
      }

      eseguiSorgenteFile(esito.nome, esito.sorgente, ctx, true);
      return;
    }

    case "/salva":
      await eseguiSalvaInterattivo(argomento, ctx);
      return;

    default: {
      const simile = suggerisciSimile(comando, COMANDI_WEB_NOTI);
      const parteSimile = simile ? ` Forse intendevi '${simile}'?` : "";
      ctx.emetti({
        tipo: "erroreTesto",
        titolo: `Comando '${comando}' non riconosciuto.${parteSimile}`,
        suggerimento: "Digita /aiuto per vedere l'elenco completo dei comandi.",
      });
      return;
    }
  }
}
