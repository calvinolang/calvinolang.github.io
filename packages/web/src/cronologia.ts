export const CAPACITA_CRONOLOGIA_PREDEFINITA = 200;

export interface CronologiaComandi {
  readonly voci: readonly string[];
  readonly indice: number;
  readonly bozzaCorrente: string;
}

export interface GestoreCronologia {
  stato(): CronologiaComandi;
  aggiungi(voce: string): void;
  precedente(bozzaAttuale: string): string | null;
  successiva(): string | null;
  ripristinaPosizione(): void;
}

export function creaCronologia(
  capacitaMassima = CAPACITA_CRONOLOGIA_PREDEFINITA,
): GestoreCronologia {
  const voci: string[] = [];
  let indice = 0;
  let bozzaCorrente = "";

  return {
    stato(): CronologiaComandi {
      return {
        voci: [...voci],
        indice,
        bozzaCorrente,
      };
    },

    aggiungi(voce: string): void {
      const pulita = voce.trim();
      if (pulita.length === 0) {
        indice = voci.length;
        bozzaCorrente = "";
        return;
      }

      if (voci.length === 0 || voci[voci.length - 1] !== voce) {
        voci.push(voce);
        if (voci.length > capacitaMassima) {
          voci.shift();
        }
      }

      indice = voci.length;
      bozzaCorrente = "";
    },

    precedente(bozzaAttuale: string): string | null {
      if (voci.length === 0 || indice === 0) {
        return null;
      }

      if (indice === voci.length) {
        bozzaCorrente = bozzaAttuale;
      }

      indice -= 1;
      return voci[indice] ?? null;
    },

    successiva(): string | null {
      if (indice >= voci.length) {
        return null;
      }

      indice += 1;
      if (indice === voci.length) {
        return bozzaCorrente;
      }

      return voci[indice] ?? null;
    },

    ripristinaPosizione(): void {
      indice = voci.length;
      bozzaCorrente = "";
    },
  };
}
