// Moonlit Market — entry point for the make.fun game kit (Node 22).
//
// The playable game is a single static page: game/index.html.
// This program copies that page into out/game/index.html so the
// grader can serve the built game from a predictable location.
//
// Important path rule: grading may launch this program with the
// working directory set to "/" while the repository itself lives
// at "/bot". Resolving files against process.cwd() would then
// look in the wrong place and fail. So we never trust cwd first.
//
// Instead we try, in order:
//   1. the directory containing this script (normal local runs),
//   2. "/bot" (the grading container layout),
//   3. the current working directory (last-resort fallback).
// The first candidate that actually contains game/index.html wins.

import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Directory of this main.ts file, derived from its own URL so it
// stays correct no matter where the process was started from.
const scriptDir = dirname(fileURLToPath(import.meta.url));

// Candidate repository roots, most trustworthy first.
const candidates: string[] = [scriptDir, "/bot", process.cwd()];

// Pick the first candidate that really holds the game page.
const root: string | undefined = candidates.find((dir: string) =>
  existsSync(join(dir, "game", "index.html")),
);

// If none of the candidates has the game, fail loudly with every
// path we tried, so the grading log shows exactly what went wrong.
if (!root) {
  const tried: string = candidates
    .map((dir: string) => join(dir, "game", "index.html"))
    .join(", ");
  console.error(`Moonlit Market: game/index.html not found; tried: ${tried}`);
  process.exit(1);
}

// Source page inside the repository.
const src: string = join(root, "game", "index.html");

// Output directory the grader expects the built game in.
const outDir: string = join(root, "out", "game");

// Final destination of the copied game page.
const dest: string = join(outDir, "index.html");

// Create out/game/ if it does not exist yet (recursive is safe
// when the directory is already there).
mkdirSync(outDir, { recursive: true });

// Copy the game page byte-for-byte; the game is fully offline and
// self-contained, so no bundling or asset processing is needed.
copyFileSync(src, dest);

// Confirm success in the log with the exact destination path.
console.log(`Moonlit Market: game copied to ${dest}`);
