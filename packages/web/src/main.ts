import "./stili/tema.css";
import "./stili/sito.css";
import { montaConsoleWeb } from "./montaConsole.js";
import { montaSitoCalvino } from "./sito/montaSito.js";

const contenitoreSito = document.getElementById("sito-calvino");
if (contenitoreSito) {
  montaSitoCalvino(contenitoreSito);
} else {
  const contenitoreConsole = document.getElementById("console-calvino");
  if (contenitoreConsole) {
    montaConsoleWeb(contenitoreConsole, { focusAutomatico: true });
  }
}
