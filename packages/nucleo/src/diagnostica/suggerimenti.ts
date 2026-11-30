export function distanzaLevenshtein(a: string, b: string): number {
  const lunA = a.length;
  const lunB = b.length;
  if (lunA === 0) return lunB;
  if (lunB === 0) return lunA;

  let precedente = new Array<number>(lunB + 1);
  let corrente = new Array<number>(lunB + 1);

  for (let j = 0; j <= lunB; j++) {
    precedente[j] = j;
  }

  for (let i = 1; i <= lunA; i++) {
    corrente[0] = i;
    const carA = a[i - 1];
    for (let j = 1; j <= lunB; j++) {
      const costo = carA === b[j - 1] ? 0 : 1;
      corrente[j] = Math.min(
        precedente[j] + 1,
        corrente[j - 1] + 1,
        precedente[j - 1] + costo,
      );
    }
    const scambio = precedente;
    precedente = corrente;
    corrente = scambio;
  }

  return precedente[lunB];
}

export function suggerisciSimile(
  parola: string,
  candidati: readonly string[],
): string | undefined {
  const pulita = parola.trim();
  if (pulita.length === 0 || candidati.length === 0) {
    return undefined;
  }

  const soglia = pulita.length >= 4 ? 2 : 1;
  const parolaMin = pulita.toLocaleLowerCase("it-IT");

  let migliore: string | undefined;
  let distanzaMigliore = soglia + 1;

  for (const candidato of candidati) {
    if (candidato === pulita) {
      continue;
    }
    const candMin = candidato.toLocaleLowerCase("it-IT");
    const distanza = distanzaLevenshtein(parolaMin, candMin);
    if (distanza < distanzaMigliore && distanza <= soglia) {
      distanzaMigliore = distanza;
      migliore = candidato;
    }
  }

  return migliore;
}
