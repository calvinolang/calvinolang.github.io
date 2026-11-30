import type { TipoCalvino } from "./rappresentazione.js";

export interface VoceSimboloTipo {
  readonly tipo: TipoCalvino;
  readonly mutabile: boolean;
  inizializzata: boolean;
  readonly diSistema: boolean;
}

export class AmbienteTipi {
  private readonly simboli = new Map<string, VoceSimboloTipo>();
  private readonly aliasTipi = new Map<string, TipoCalvino>();

  constructor(private readonly genitore?: AmbienteTipi) {}

  dichiara(
    nome: string,
    tipo: TipoCalvino,
    mutabile: boolean,
    inizializzata = true,
    diSistema = false,
  ): boolean {
    if (this.simboli.has(nome)) {
      return false;
    }
    this.simboli.set(nome, { tipo, mutabile, inizializzata, diSistema });
    return true;
  }

  aggiornaDichiarazione(
    nome: string,
    tipo: TipoCalvino,
    mutabile: boolean,
    inizializzata = true,
  ): void {
    const esistente = this.simboli.get(nome);
    if (esistente) {
      this.simboli.set(nome, {
        tipo,
        mutabile,
        inizializzata,
        diSistema: esistente.diSistema,
      });
    } else {
      this.simboli.set(nome, { tipo, mutabile, inizializzata, diSistema: false });
    }
  }

  cerca(nome: string): VoceSimboloTipo | undefined {
    const locale = this.simboli.get(nome);
    if (locale) return locale;
    return this.genitore?.cerca(nome);
  }

  cercaLocale(nome: string): VoceSimboloTipo | undefined {
    return this.simboli.get(nome);
  }

  marcaInizializzata(nome: string): void {
    const locale = this.simboli.get(nome);
    if (locale) {
      locale.inizializzata = true;
      return;
    }
    this.genitore?.marcaInizializzata(nome);
  }

  dichiaraAlias(nome: string, tipo: TipoCalvino): boolean {
    if (this.aliasTipi.has(nome)) {
      return false;
    }
    this.aliasTipi.set(nome, tipo);
    return true;
  }

  cercaAlias(nome: string): TipoCalvino | undefined {
    const locale = this.aliasTipi.get(nome);
    if (locale) return locale;
    return this.genitore?.cercaAlias(nome);
  }

  tuttiINomiSimboli(): string[] {
    const insieme = new Set<string>();
    let corrente: AmbienteTipi | undefined = this;
    while (corrente) {
      for (const chiave of corrente.simboli.keys()) {
        insieme.add(chiave);
      }
      corrente = corrente.genitore;
    }
    return [...insieme];
  }

  tuttiINomiAlias(): string[] {
    const insieme = new Set<string>();
    let corrente: AmbienteTipi | undefined = this;
    while (corrente) {
      for (const chiave of corrente.aliasTipi.keys()) {
        insieme.add(chiave);
      }
      corrente = corrente.genitore;
    }
    return [...insieme];
  }

  nomiSimboliUtente(): string[] {
    const nomi: string[] = [];
    for (const [nome, voce] of this.simboli.entries()) {
      if (!voce.diSistema) {
        nomi.push(nome);
      }
    }
    return nomi;
  }

  clona(): AmbienteTipi {
    const copia = new AmbienteTipi(this.genitore?.clona());
    for (const [nome, voce] of this.simboli.entries()) {
      copia.simboli.set(nome, {
        tipo: voce.tipo,
        mutabile: voce.mutabile,
        inizializzata: voce.inizializzata,
        diSistema: voce.diSistema,
      });
    }
    for (const [nome, tipo] of this.aliasTipi.entries()) {
      copia.aliasTipi.set(nome, tipo);
    }
    return copia;
  }
}
