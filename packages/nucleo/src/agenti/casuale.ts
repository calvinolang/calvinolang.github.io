export interface GeneratoreCasuale {
  impostaSeme(seme: number): void;
  prossimo(): number;
  tra(minimo: number, massimo: number): number;
  intero(minimo: number, massimo: number): number;
  mescola<T>(elementi: readonly T[]): T[];
}

function normalizzaSeme(seme: number): number {
  const intero = Math.trunc(seme) | 0;
  return intero === 0 ? 0x6d2b79f5 : intero >>> 0;
}

export function creaGeneratoreCasuale(semeIniziale?: number): GeneratoreCasuale {
  let stato = normalizzaSeme(
    semeIniziale ?? Math.floor(Math.random() * 0xffffffff),
  );

  // Mulberry32 — PRNG 32-bit deterministico, veloce e portabile
  const prossimo = (): number => {
    stato = (stato + 0x6d2b79f5) | 0;
    let t = Math.imul(stato ^ (stato >>> 15), 1 | stato);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };

  return {
    impostaSeme(seme: number): void {
      stato = normalizzaSeme(seme);
    },

    prossimo,

    tra(minimo: number, massimo: number): number {
      return minimo + prossimo() * (massimo - minimo);
    },

    intero(minimo: number, massimo: number): number {
      return minimo + Math.floor(prossimo() * (massimo - minimo + 1));
    },

    mescola<T>(elementi: readonly T[]): T[] {
      const copia = [...elementi];
      for (let i = copia.length - 1; i > 0; i -= 1) {
        const j = Math.floor(prossimo() * (i + 1));
        const tmp = copia[i];
        copia[i] = copia[j];
        copia[j] = tmp;
      }
      return copia;
    },
  };
}
