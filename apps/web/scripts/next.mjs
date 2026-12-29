import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import process from "node:process";
import { URL } from "node:url";

const envFile = new URL("../../../.env", import.meta.url);
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

// Next dev forwards Node CLI options to its child process. Load dotenv
// programmatically instead of forwarding the unsupported --env-file flag.
const require = createRequire(import.meta.url);
const entry = require.resolve("next/dist/bin/next");
process.argv[1] = entry;
require(entry);
