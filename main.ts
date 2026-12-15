// Entry point for the make.fun game kit (Node 22).
// The playable game is the static site in game/.
//
// Grading may start this program with cwd=/ while the repo lives at
// /bot, so never resolve paths against process.cwd(). Resolve them
// relative to this script first, then fall back to /bot, then cwd.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const candidates = [scriptDir, "/bot", process.cwd()];
const root = candidates.find((dir) =>
  existsSync(join(dir, "game", "index.html")),
);

if (!root) {
  console.error(
    "Moonlit Market: game/index.html not found; tried: " +
      candidates.map((dir) => join(dir, "game", "index.html")).join(", "),
  );
  process.exit(1);
}

const src = join(root, "game", "index.html");
const outDir = join(root, "out", "game");
const dest = join(outDir, "index.html");
mkdirSync(outDir, { recursive: true });
copyFileSync(src, dest);
console.log(`Moonlit Market: game copied to ${dest}`);
