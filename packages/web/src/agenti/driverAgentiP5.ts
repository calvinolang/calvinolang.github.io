import type p5 from "p5";
import type {
  DriverAgenti,
  IstantaneaAgente,
  IstantaneaMondoAgenti,
} from "@calvino/nucleo";

export interface OpzioniDriverAgentiP5 {
  readonly contenitore: HTMLElement;
  readonly suPasso: () => void;
}

export interface DriverAgentiWeb extends DriverAgenti {
  salvaImmagine(nomeBase?: string): void;
  distruggi(): void;
}

function disegnaFormaAgente(p: p5, a: IstantaneaAgente, dimCella: number): void {
  const raggio = Math.max(3, dimCella * 0.42 * a.dimensione);
  p.push();
  p.translate(a.x * dimCella, a.y * dimCella);
  p.rotate(a.direzione);
  p.noStroke();
  p.fill(a.colore.r, a.colore.g, a.colore.b, a.colore.a);

  switch (a.forma) {
    case "cerchio":
      p.circle(0, 0, raggio * 2);
      break;
    case "quadrato":
      p.rect(-raggio, -raggio, raggio * 2, raggio * 2);
      break;
    case "triangolo":
      p.triangle(raggio * 1.2, 0, -raggio, -raggio * 0.85, -raggio, raggio * 0.85);
      break;
    case "freccia":
    default:
      p.beginShape();
      p.vertex(raggio * 1.3, 0);
      p.vertex(-raggio, -raggio * 0.85);
      p.vertex(-raggio * 0.45, 0);
      p.vertex(-raggio, raggio * 0.85);
      p.endShape(p.CLOSE);
      break;
  }

  p.pop();
}

function disegnaIstantanea(p: p5, stato: IstantaneaMondoAgenti): void {
  const dim = stato.dimensioneCella;
  const larghezzaPx = Math.round(stato.larghezza * dim);
  const altezzaPx = Math.round(stato.altezza * dim);

  if (p.width !== larghezzaPx || p.height !== altezzaPx) {
    p.resizeCanvas(larghezzaPx, altezzaPx);
  }

  p.background(stato.sfondo.r, stato.sfondo.g, stato.sfondo.b, stato.sfondo.a);

  // Celle con colore diverso dallo sfondo (ottimizzazione pulita e leggibile)
  p.noStroke();
  for (const c of stato.celle) {
    if (
      c.colore.r === stato.sfondo.r &&
      c.colore.g === stato.sfondo.g &&
      c.colore.b === stato.sfondo.b &&
      c.colore.a === stato.sfondo.a
    ) {
      continue;
    }
    p.fill(c.colore.r, c.colore.g, c.colore.b, c.colore.a);
    p.rect(c.x * dim, c.y * dim, dim + 0.5, dim + 0.5);
  }

  // Tracce delle penne
  if (stato.tracce.length > 0) {
    p.strokeWeight(Math.max(1.5, dim * 0.14));
    for (const t of stato.tracce) {
      p.stroke(t.colore.r, t.colore.g, t.colore.b, t.colore.a);
      p.line(t.x1 * dim, t.y1 * dim, t.x2 * dim, t.y2 * dim);
    }
  }

  // Agenti orientati
  for (const a of stato.agenti) {
    disegnaFormaAgente(p, a, dim);
  }
}

export function creaDriverAgentiP5(
  opzioni: OpzioniDriverAgentiP5,
): DriverAgentiWeb {
  let istanza: p5 | null = null;
  let caricamentoInCorso = false;
  let generazione = 0;
  let pronto = false;
  let simulazioneAttiva = false;
  let ppsCorrente = 15;
  let ultimaIstantanea: IstantaneaMondoAgenti | null = null;

  const avviaIstanza = (iniziale: IstantaneaMondoAgenti): void => {
    opzioni.contenitore.textContent = "";
    pronto = false;
    caricamentoInCorso = true;
    const genCorrente = ++generazione;

    void import("p5").then((modulo) => {
      if (genCorrente !== generazione) return;
      const CostruttoreP5 = modulo.default;
      caricamentoInCorso = false;

      istanza = new CostruttoreP5((p: p5) => {
        p.setup = () => {
          const snap = ultimaIstantanea ?? iniziale;
          p.createCanvas(
            Math.round(snap.larghezza * snap.dimensioneCella),
            Math.round(snap.altezza * snap.dimensioneCella),
          );
          p.angleMode(p.DEGREES);
          p.frameRate(ppsCorrente);
          pronto = true;
          disegnaIstantanea(p, snap);
          if (simulazioneAttiva) {
            p.loop();
          } else {
            p.noLoop();
          }
        };

        p.draw = () => {
          if (simulazioneAttiva) {
            opzioni.suPasso();
          }
          if (ultimaIstantanea) {
            disegnaIstantanea(p, ultimaIstantanea);
          }
        };
      }, opzioni.contenitore);
    });
  };

  const rimuoviIstanza = (): void => {
    generazione += 1;
    caricamentoInCorso = false;
    simulazioneAttiva = false;
    pronto = false;
    ultimaIstantanea = null;
    if (istanza) {
      try {
        istanza.noLoop();
        istanza.remove();
      } catch {
        // Ignora errori in fase di chiusura
      }
      istanza = null;
    }
    opzioni.contenitore.textContent = "";
  };

  return {
    aggiornaMondo(istantanea: IstantaneaMondoAgenti): void {
      ultimaIstantanea = istantanea;
      ppsCorrente = istantanea.passiAlSecondo;

      if (!istanza && !caricamentoInCorso) {
        avviaIstanza(istantanea);
        return;
      }

      if (istanza && pronto && !simulazioneAttiva) {
        disegnaIstantanea(istanza, istantanea);
      }
    },

    impostaCiclo(attiva: boolean, pps: number): void {
      simulazioneAttiva = attiva;
      ppsCorrente = pps;
      if (istanza && pronto) {
        istanza.frameRate(pps);
        if (attiva) {
          istanza.loop();
        } else {
          istanza.noLoop();
        }
      }
    },

    impostaPassiAlSecondo(pps: number): void {
      ppsCorrente = pps;
      if (istanza && pronto) {
        istanza.frameRate(pps);
      }
    },

    ferma(): void {
      simulazioneAttiva = false;
      if (istanza && pronto) {
        istanza.noLoop();
      }
    },

    riprendi(): void {
      simulazioneAttiva = true;
      if (istanza && pronto) {
        istanza.frameRate(ppsCorrente);
        istanza.loop();
      }
    },

    salvaImmagine(nomeBase = "simulazione"): void {
      if (istanza && pronto) {
        istanza.saveCanvas(nomeBase, "png");
      }
    },

    azzera(): void {
      rimuoviIstanza();
    },

    distruggi(): void {
      rimuoviIstanza();
    },
  };
}
