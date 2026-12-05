import type p5 from "p5";
import type {
  ComandoGrafico,
  DriverGrafico,
  EventoGrafico,
} from "@calvino/nucleo";

export interface OpzioniDriverP5 {
  readonly contenitore: HTMLElement;
  readonly suFotogramma: () => void;
  readonly suEvento: (evento: EventoGrafico) => void;
}

export interface DriverGraficoWeb extends DriverGrafico {
  salvaImmagine(nomeBase?: string): void;
  distruggi(): void;
}

function dentroTela(p: p5, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x <= p.width && y <= p.height;
}

function eseguiSuP5(p: p5, cmd: ComandoGrafico): void {
  switch (cmd.tipo) {
    case "creaTela":
      p.resizeCanvas(cmd.larghezza, cmd.altezza);
      p.angleMode(p.DEGREES);
      return;
    case "sfondo":
      p.background(cmd.colore.r, cmd.colore.g, cmd.colore.b, cmd.colore.a);
      return;
    case "punto":
      p.point(cmd.x, cmd.y);
      return;
    case "linea":
      p.line(cmd.x1, cmd.y1, cmd.x2, cmd.y2);
      return;
    case "rettangolo":
      if (cmd.raggio !== undefined) {
        p.rect(cmd.x, cmd.y, cmd.larghezza, cmd.altezza, cmd.raggio);
      } else {
        p.rect(cmd.x, cmd.y, cmd.larghezza, cmd.altezza);
      }
      return;
    case "quadrato":
      if (cmd.raggio !== undefined) {
        p.square(cmd.x, cmd.y, cmd.lato, cmd.raggio);
      } else {
        p.square(cmd.x, cmd.y, cmd.lato);
      }
      return;
    case "cerchio":
      p.circle(cmd.x, cmd.y, cmd.diametro);
      return;
    case "ellisse":
      p.ellipse(cmd.x, cmd.y, cmd.larghezza, cmd.altezza);
      return;
    case "triangolo":
      p.triangle(cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x3, cmd.y3);
      return;
    case "arco":
      p.arc(cmd.x, cmd.y, cmd.larghezza, cmd.altezza, cmd.inizio, cmd.fine);
      return;
    case "iniziaForma":
      p.beginShape();
      return;
    case "vertice":
      p.vertex(cmd.x, cmd.y);
      return;
    case "terminaForma":
      if (cmd.chiudi) {
        p.endShape(p.CLOSE);
      } else {
        p.endShape();
      }
      return;
    case "scriviTesto":
      p.text(cmd.contenuto, cmd.x, cmd.y);
      return;
    case "dimensioneTesto":
      p.textSize(cmd.dimensione);
      return;
    case "allineamentoTesto": {
      const orizz =
        cmd.orizzontale === "sinistra"
          ? p.LEFT
          : cmd.orizzontale === "destra"
            ? p.RIGHT
            : p.CENTER;
      const vert =
        cmd.verticale === "alto"
          ? p.TOP
          : cmd.verticale === "centro"
            ? p.CENTER
            : p.BOTTOM;
      p.textAlign(orizz, vert);
      return;
    }
    case "riempimento":
      p.fill(cmd.colore.r, cmd.colore.g, cmd.colore.b, cmd.colore.a);
      return;
    case "nessunRiempimento":
      p.noFill();
      return;
    case "contorno":
      p.stroke(cmd.colore.r, cmd.colore.g, cmd.colore.b, cmd.colore.a);
      return;
    case "nessunContorno":
      p.noStroke();
      return;
    case "spessoreContorno":
      p.strokeWeight(cmd.spessore);
      return;
    case "trasla":
      p.translate(cmd.dx, cmd.dy);
      return;
    case "ruota":
      p.rotate(cmd.angolo);
      return;
    case "scala":
      p.scale(cmd.fx, cmd.fy);
      return;
    case "modalitaAngoli":
      p.angleMode(cmd.unita === "radianti" ? p.RADIANS : p.DEGREES);
      return;
    case "salvaStile":
      p.push();
      return;
    case "ripristinaStile":
      p.pop();
      return;
  }
}

export function creaDriverP5(opzioni: OpzioniDriverP5): DriverGraficoWeb {
  let istanza: p5 | null = null;
  let caricamentoInCorso = false;
  let generazione = 0;
  let pronto = false;
  let animazioneAttiva = false;
  let fpsCorrente = 60;
  const codaInAttesa: ComandoGrafico[] = [];

  const avviaIstanza = (larghezza: number, altezza: number): void => {
    opzioni.contenitore.textContent = "";
    pronto = false;
    caricamentoInCorso = true;
    const genCorrente = ++generazione;

    void import("p5").then((modulo) => {
      if (genCorrente !== generazione) {
        return;
      }
      const CostruttoreP5 = modulo.default;
      caricamentoInCorso = false;

      istanza = new CostruttoreP5((p: p5) => {
        p.setup = () => {
          p.createCanvas(larghezza, altezza);
          p.angleMode(p.DEGREES);
          p.frameRate(fpsCorrente);
          pronto = true;

          while (codaInAttesa.length > 0) {
            const cmd = codaInAttesa.shift()!;
            eseguiSuP5(p, cmd);
          }

          if (animazioneAttiva) {
            p.loop();
          } else {
            p.noLoop();
          }
        };

        p.draw = () => {
          if (!animazioneAttiva) return;
          opzioni.suFotogramma();
        };

        p.mouseClicked = () => {
          if (dentroTela(p, p.mouseX, p.mouseY)) {
            opzioni.suEvento({ tipo: "clickMouse", x: p.mouseX, y: p.mouseY });
          }
        };

        p.mousePressed = () => {
          if (dentroTela(p, p.mouseX, p.mouseY)) {
            opzioni.suEvento({ tipo: "pressioneMouse", x: p.mouseX, y: p.mouseY });
          }
        };

        p.mouseReleased = () => {
          if (dentroTela(p, p.mouseX, p.mouseY)) {
            opzioni.suEvento({ tipo: "rilascioMouse", x: p.mouseX, y: p.mouseY });
          }
        };

        p.mouseMoved = () => {
          if (dentroTela(p, p.mouseX, p.mouseY)) {
            opzioni.suEvento({ tipo: "movimentoMouse", x: p.mouseX, y: p.mouseY });
          }
        };
      }, opzioni.contenitore);
    });
  };

  const rimuoviIstanza = (): void => {
    generazione += 1;
    caricamentoInCorso = false;
    animazioneAttiva = false;
    pronto = false;
    codaInAttesa.length = 0;
    if (istanza) {
      try {
        istanza.noLoop();
        istanza.remove();
      } catch {
        // Ignora errori di rimozione in chiusura pagina
      }
      istanza = null;
    }
    opzioni.contenitore.textContent = "";
  };

  return {
    eseguiComando(comando: ComandoGrafico): void {
      if (comando.tipo === "creaTela") {
        if (!istanza && !caricamentoInCorso) {
          avviaIstanza(comando.larghezza, comando.altezza);
          return;
        }
      }

      if (!istanza && !caricamentoInCorso) {
        return;
      }

      if (!pronto || !istanza) {
        codaInAttesa.push(comando);
        return;
      }

      eseguiSuP5(istanza, comando);
    },

    impostaAnimazione(attiva: boolean, fps: number): void {
      animazioneAttiva = attiva;
      fpsCorrente = fps;
      if (istanza && pronto) {
        istanza.frameRate(fps);
        if (attiva) {
          istanza.loop();
        } else {
          istanza.noLoop();
        }
      }
    },

    impostaFotogrammiAlSecondo(fps: number): void {
      fpsCorrente = fps;
      if (istanza && pronto) {
        istanza.frameRate(fps);
      }
    },

    fermaCiclo(): void {
      animazioneAttiva = false;
      if (istanza && pronto) {
        istanza.noLoop();
      }
    },

    riprendiCiclo(): void {
      animazioneAttiva = true;
      if (istanza && pronto) {
        istanza.loop();
      }
    },

    ridisegna(): void {
      if (istanza && pronto) {
        const eraAttiva = animazioneAttiva;
        animazioneAttiva = true;
        try {
          istanza.redraw();
        } finally {
          animazioneAttiva = eraAttiva;
        }
      }
    },

    salvaImmagine(nomeBase = "disegno"): void {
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
