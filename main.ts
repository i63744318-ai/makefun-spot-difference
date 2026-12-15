// Entry point placeholder for the make.fun game kit (Node 22).
// The playable game is the static site in game/. Before submitting,
// copy vendor/makefun-game.ts from the kit unchanged and wire this
// file to the kit's expected export.
import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("out/game", { recursive: true });
copyFileSync("game/index.html", "out/game/index.html");
console.log("Moonlit Market: game copied to out/game/index.html");
