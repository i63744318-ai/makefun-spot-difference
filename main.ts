// Moonlit Market — entry point for the make.fun game kit (Node 22).
//
// The playable game is a single static page: game/index.html.
// This program copies that page to the grader output location:
//   1. $MAKEFUN_OUTPUT_DIR/game/index.html when that variable is set,
//   2. /output/game/index.html in the grading container,
//   3. out/game/index.html for normal local runs.
// The repository itself is read-only during grading, so writing
// back into the repo (the old out/ behaviour) fails there.
//
// Path rule: grading launches this program with the working
// directory set to "/" while the repository lives at "/bot".
// Resolving files against process.cwd() would look in the wrong
// place, so we never trust cwd first. Candidate roots, in order:
//   1. the directory containing this script (normal local runs),
//   2. "/bot" (the grading container layout),
//   3. the current working directory (last-resort fallback).
// The first candidate that actually contains game/index.html wins.

import { chmodSync, copyFileSync, existsSync, mkdirSync } from "node:fs";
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

// Output base: grader-provided directory first, then the fixed
// grading mount, then a local out/ folder next to the game.
const envOut: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
const outBase: string = envOut
  ? envOut
  : existsSync("/output")
    ? "/output"
    : join(root, "out");

// Final destination of the copied game page.
const outDir: string = join(outBase, "game");
const dest: string = join(outDir, "index.html");

// Create the output directory (world-readable, recursive is safe
// when it already exists). Never chmod the output base itself.
mkdirSync(outDir, { recursive: true, mode: 0o755 });

// Copy the game page byte-for-byte; the game is fully offline and
// self-contained, so no bundling or asset processing is needed.
copyFileSync(src, dest);

// Make sure the grader (a different user) can read the result.
try {
  chmodSync(dest, 0o644);
} catch {
  // Permissions are best-effort; the copy already succeeded.
}

// Confirm success in the log with the exact destination path.
console.log(`Moonlit Market: game copied to ${dest}`);
