import { analizzaLessico } from "./lexer.js";

/**
 * Stabilisce se un frammento di codice inserito nella console interattiva
 * richiede righe aggiuntive per essere completato (parentesi `()`, `[]`, `{}`
 * o interpolazioni `${}` non bilanciate, commento `/*` o template `` ` `` non chiusi).
 * Restituisce `false` per input completi o per errori lessicali monoriga non
 * risolvibili aggiungendo nuove righe (es. stringa `"..."` non chiusa).
 */
export function eInputIncompleto(sorgente: string): boolean {
  if (sorgente.trim().length === 0) {
    return false;
  }

  const { token, errori } = analizzaLessico(sorgente, "console");

  for (const err of errori) {
    // Un commento /* o un template multiriga ` non chiusi si risolvono aggiungendo righe
    if (err.codice === "LES002") {
      return true;
    }
    if (err.codice === "LES001" && err.messaggio.includes("`")) {
      return true;
    }
    // Stringhe monoriga non chiuse o caratteri illegali vanno segnalati subito
    if (err.codice === "LES001" || err.codice === "LES003" || err.codice === "LES004") {
      return false;
    }
  }

  let tonde = 0;
  let quadre = 0;
  let graffe = 0;
  let interpolazioniAperte = 0;

  for (const t of token) {
    switch (t.tipo) {
      case "TondaAperta":
        tonde++;
        break;
      case "TondaChiusa":
        tonde--;
        break;
      case "QuadraAperta":
        quadre++;
        break;
      case "QuadraChiusa":
        quadre--;
        break;
      case "GraffaAperta":
        graffe++;
        break;
      case "GraffaChiusa":
        graffe--;
        break;
      case "TemplateInizio":
        interpolazioniAperte++;
        break;
      case "TemplateFine":
        interpolazioniAperte = Math.max(0, interpolazioniAperte - 1);
        break;
      default:
        break;
    }
  }

  if (tonde > 0 || quadre > 0 || graffe > 0 || interpolazioniAperte > 0) {
    return true;
  }

  return false;
}
