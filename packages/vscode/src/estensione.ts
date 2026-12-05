import * as vscode from "vscode";
import { attivaEstensione } from "./attivazione.js";
import type { ContestoEstensioneVscode } from "./tipiVscode.js";

export function activate(contesto: ContestoEstensioneVscode): void {
  attivaEstensione(contesto, vscode);
}

export function deactivate(): void {
  // Tutte le risorse registrate vengono rilasciate automaticamente da contesto.subscriptions
}
