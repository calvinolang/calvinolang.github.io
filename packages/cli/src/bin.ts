#!/usr/bin/env node
import { eseguiCli } from "./cli.js";

const codiceUscita = await eseguiCli(process.argv.slice(2));
process.exitCode = codiceUscita;
