import type { ValoreCalvino } from "./valori.js";

export interface VoceValore {
  valore: ValoreCalvino | undefined;
  readonly mutabile: boolean;
  inizializzata: boolean;
  readonly diSistema: boolean;
}

export class AmbienteValori {
  private readonly legami = new Map<string, VoceValore>();

  constructor(private readonly genitore?: AmbienteValori) {}

  definisci(
    nome: string,
    valore: ValoreCalvino | undefined,
    mutabile: boolean,
    inizializzata = true,
    diSistema = false,
  ): void {
    this.legami.set(nome, {
      valore,
      mutabile,
      inizializzata,
      diSistema,
    });
  }

  cercaVoce(nome: string): VoceValore | undefined {
    const locale = this.legami.get(nome);
    if (locale) return locale;
    return this.genitore?.cercaVoce(nome);
  }

  assegna(nome: string, valore: ValoreCalvino): "ok" | "nonTrovata" | "costante" {
    const locale = this.legami.get(nome);
    if (locale) {
      if (!locale.mutabile) {
        return "costante";
      }
      locale.valore = valore;
      locale.inizializzata = true;
      return "ok";
    }
    if (this.genitore) {
      return this.genitore.assegna(nome, valore);
    }
    return "nonTrovata";
  }

  tuttiINomi(): string[] {
    const insieme = new Set<string>();
    let corrente: AmbienteValori | undefined = this;
    while (corrente) {
      for (const chiave of corrente.legami.keys()) {
        insieme.add(chiave);
      }
      corrente = corrente.genitore;
    }
    return [...insieme];
  }

  nomiUtente(): string[] {
    const nomi: string[] = [];
    for (const [nome, voce] of this.legami.entries()) {
      if (!voce.diSistema) {
        nomi.push(nome);
      }
    }
    return nomi;
  }

  salvaSnapshot(): Map<string, VoceValore> {
    const snap = new Map<string, VoceValore>();
    const visti = new WeakMap<object, ValoreCalvino>();
    for (const [nome, voce] of this.legami.entries()) {
      snap.set(nome, {
        valore: clonaValoreSuperficiale(voce.valore, visti),
        mutabile: voce.mutabile,
        inizializzata: voce.inizializzata,
        diSistema: voce.diSistema,
      });
    }
    return snap;
  }

  ripristinaSnapshot(snap: Map<string, VoceValore>): void {
    this.legami.clear();
    for (const [nome, voce] of snap.entries()) {
      this.legami.set(nome, voce);
    }
  }

  clona(visti = new WeakMap<object, ValoreCalvino>()): AmbienteValori {
    const copia = new AmbienteValori(this.genitore?.clona(visti));
    for (const [nome, voce] of this.legami.entries()) {
      copia.legami.set(nome, {
        valore: clonaValoreSuperficiale(voce.valore, visti),
        mutabile: voce.mutabile,
        inizializzata: voce.inizializzata,
        diSistema: voce.diSistema,
      });
    }
    return copia;
  }
}

function clonaValoreSuperficiale(
  valore: ValoreCalvino | undefined,
  visti = new WeakMap<object, ValoreCalvino>(),
): ValoreCalvino | undefined {
  if (!valore) return undefined;
  if (valore.genere === "lista") {
    const giaVisto = visti.get(valore);
    if (giaVisto) return giaVisto;
    const elementiCopia: ValoreCalvino[] = [];
    const copiaLista: ValoreCalvino = {
      genere: "lista",
      elementi: elementiCopia,
    };
    visti.set(valore, copiaLista);
    for (const el of valore.elementi) {
      elementiCopia.push(clonaValoreSuperficiale(el, visti)!);
    }
    return copiaLista;
  }
  if (valore.genere === "oggetto") {
    const giaVisto = visti.get(valore);
    if (giaVisto) return giaVisto;
    const proprietaCopia = new Map<string, ValoreCalvino>();
    const copiaOggetto: ValoreCalvino = {
      genere: "oggetto",
      proprieta: proprietaCopia,
    };
    visti.set(valore, copiaOggetto);
    for (const [k, v] of valore.proprieta.entries()) {
      proprietaCopia.set(k, clonaValoreSuperficiale(v, visti)!);
    }
    return copiaOggetto;
  }
  return valore;
}
