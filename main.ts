// Moonlit Market hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output
// directory and writes dossier.json there with the vendored library.
// Output is MAKEFUN_OUTPUT_DIR when set, else /output in the grader,
// else a local out/ folder. The repo is read-only while grading and
// the working directory is "/", so paths resolve from this file.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";
import { SHOT1, SHOT2, SHOT3 } from "./screenshots-data.ts";

const here: string = dirname(fileURLToPath(import.meta.url));
const root: string = existsSync(join(here, "game", "index.html")) ? here : "/bot";

const envOut: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
const out: string = envOut ? envOut : existsSync("/output") ? "/output" : join(root, "out");

mkdirSync(out, { recursive: true, mode: 0o755 });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true, mode: 0o755 });
const shots: Array<[string, string]> = [
  ["1-night-market.jpg", SHOT1],
  ["2-harbor-dawn.jpg", SHOT2],
  ["3-garden-party.jpg", SHOT3],
];
for (const [name, data] of shots) {
  writeFileSync(join(out, "screenshots", name), Buffer.from(data, "base64"), { mode: 0o644 });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, "dossier.json"), buildDossier(out, caps), { mode: 0o644 });
console.log(`Moonlit Market: dossier written to ${join(out, "dossier.json")}`);
