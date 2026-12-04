// main.ts - hand the game in. Copies game/ and screenshots/ beside this file into /output
// (MAKEFUN_OUTPUT_DIR outside the grader) and writes the dossier the judge reads.
import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
// the grader sets MAKEFUN_OUTPUT_DIR; a bare `node main.ts out` is the local equivalent
const out = process.argv[2] || process.env.MAKEFUN_OUTPUT_DIR || "/output";

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: DOSSIER_MAX_IMAGES, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// an entry with no page is not a game: stop before writing a dossier that claims otherwise
if (!existsSync(join(here, "game", "index.html"))) {
  console.error("main.ts: game/index.html is missing, nothing to hand in");
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
const shots = join(here, "screenshots");
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(shots)) cpSync(shots, join(out, "screenshots"), { recursive: true });

// count what went out, so a local run says what the grader will see
function walk(dir) {
  let files = 0, bytes = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      const sub = walk(p);
      files += sub.files;
      bytes += sub.bytes;
    } else {
      files++;
      bytes += st.size;
    }
  }
  return { files, bytes };
}
const g = walk(join(out, "game"));
const s = walk(join(out, "screenshots"));

try {
  const text = buildDossier(out, caps);
  writeFileSync(join(out, "dossier.json"), text);
  console.log(
    "dossier.json " + text.length + " bytes (cap " + DOSSIER_MAX_BYTES + ")" +
    " | game " + g.files + " files " + g.bytes + " bytes" +
    " | screenshots " + s.files + " files " + s.bytes + " bytes",
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error("main.ts: no dossier.json written: " + err.message);
  process.exit(1);
}
