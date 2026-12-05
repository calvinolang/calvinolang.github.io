declare module "vscode" {
  import type { ApiVscode } from "./tipiVscode.js";
  const api: ApiVscode;
  export = api;
}
