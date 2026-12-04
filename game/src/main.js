// main.js - the run: input, flight physics, scanning, sector advance, the loop.
// state.js holds the world, hud.js writes the page, render.js paints the frame.
import { WORLD, SECTORS, buildSector, ship, S } from "./state.js";
import { logLine, clearLog, refresh, banner, hideBanner } from "./hud.js";
import { attach, resize, size, seedStars, frame } from "./render.js";

const canvas = document.getElementById("cv");
attach(canvas);
resize(canvas);
seedStars(260);

const keys = Object.create(null);
addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "KeyE") scan();
  if (e.code === "KeyR") reset();
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
});
addEventListener("keyup", (e) => { keys[e.code] = false; });
addEventListener("resize", () => resize(canvas));

function reset() {
  S.sectorIndex = 0;
  S.logged = 0;
  S.data = 0;
  S.found = 0;
  S.over = false;
  S.oxygen = SECTORS[0].oxygen;
  ship.x = WORLD / 2;
  ship.y = WORLD / 2;
  ship.vx = 0;
  ship.vy = 0;
  ship.a = -Math.PI / 2;
  ship.fuel = 100;
  ship.hull = 100;
  S.world = buildSector(SECTORS[0]);
  hideBanner();
  clearLog("survey drone released over " + SECTORS[0].name);
  refresh(ship, S, SECTORS[S.sectorIndex].name);
}

function nextSector() {
  S.sectorIndex++;
  if (S.sectorIndex >= SECTORS.length) {
    S.over = true;
    banner("SURVEY COMPLETE",
      S.data + " data units across " + SECTORS.length + " sectors. Press R to fly again.");
    refresh(ship, S, SECTORS[SECTORS.length - 1].name);
    return;
  }
  S.world = buildSector(SECTORS[S.sectorIndex]);
  ship.x = WORLD / 2;
  ship.y = WORLD / 2;
  ship.vx = 0;
  ship.vy = 0;
  ship.fuel = Math.min(100, ship.fuel + 28);
  // carry the air you saved: a clean sector pays a bonus, a slow one does not
  const saved = Math.max(0, S.oxygen);
  S.oxygen = SECTORS[S.sectorIndex].oxygen + Math.min(60, Math.round(saved * 0.35));
  S.found = 0;
  S.data += 10;
  logLine("jump to " + SECTORS[S.sectorIndex].name + ", +10 data for a clean sector", "#7fd1ff");
  refresh(ship, S, SECTORS[S.sectorIndex].name);
  if (S.sectorIndex > 0) {
    logLine("air carried over, " + Math.round(S.oxygen) + "s on the clock", "#8ef0b0");
  }
}

function collapse(reason) {
  S.over = true;
  banner(reason, S.data + " data units logged before the survey ended. Press R to fly again.");
  refresh(ship, S, SECTORS[S.sectorIndex].name);
}

function nearestSite() {
  let best = null, bestD = 1e9;
  for (const s of S.world.sites) {
    if (s.logged) continue;
    const d = Math.hypot(s.x - ship.x, s.y - ship.y);
    if (d < bestD) { bestD = d; best = s; }
  }
  return best ? { site: best, dist: bestD } : null;
}

// logSite: the one verb the player owns. Hold near a site, press E, and the nearest
// site inside scan range is logged, paid, and tagged by how far out it sits.
function scan() {
  if (S.over || !S.world) return;
  const n = nearestSite();
  if (!n || n.dist > 108) {
    logLine("sweep found nothing in range", "#7f93ab");
    return;
  }
  const s = n.site;
  s.logged = true;
  S.found++;
  // a site pays more the further it sits from the drop point, so the far side of the
  // map is worth the fuel it costs: 1x near the middle, up to 2x out at the rim
  const reach = Math.min(1, Math.hypot(s.x - WORLD / 2, s.y - WORLD / 2) / (WORLD * 0.55));
  const worth = Math.max(1, Math.round(s.kind.data * (1 + reach)));
  S.data += worth;
  if (s.kind.fuel) ship.fuel = Math.max(0, Math.min(100, ship.fuel + s.kind.fuel));
  if (s.kind.hull) ship.hull = Math.max(0, Math.min(100, ship.hull + s.kind.hull));
  const tag = reach > 0.66 ? " [deep]" : reach > 0.33 ? " [outer]" : "";
  logLine(s.name + tag + " logged, +" + worth + " data", s.kind.colour);
  if (S.found === S.world.sites.length) {
    logLine("sector cleared", "#3ddc97");
    setTimeout(nextSector, 420);
  }
  refresh(ship, S, SECTORS[S.sectorIndex].name);
}

function thrusting() {
  return (keys["ArrowUp"] || keys["KeyW"]) && ship.fuel > 0 && !S.over;
}

function step(dt) {
  if (S.over) return;
  S.oxygen -= dt;
  if (S.oxygen <= 0) { collapse("OUT OF AIR"); return; }

  const boost = keys["ShiftLeft"] || keys["ShiftRight"] ? 1.9 : 1;
  let ax = 0, ay = 0;
  if (keys["ArrowLeft"] || keys["KeyA"]) ship.a -= 2.7 * dt;
  if (keys["ArrowRight"] || keys["KeyD"]) ship.a += 2.7 * dt;
  if (thrusting()) {
    ax = Math.cos(ship.a) * 215 * boost;
    ay = Math.sin(ship.a) * 215 * boost;
    ship.fuel = Math.max(0, ship.fuel - 8.6 * boost * dt);
  }
  if (keys["ArrowDown"] || keys["KeyS"]) {
    ax -= Math.cos(ship.a) * 95;
    ay -= Math.sin(ship.a) * 95;
    ship.fuel = Math.max(0, ship.fuel - 3.4 * dt);
  }
  ship.vx += ax * dt;
  ship.vy += ay * dt;
  ship.vx *= 1 - 1.1 * dt;
  ship.vy *= 1 - 1.1 * dt;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  if (ship.x < 26) { ship.x = 26; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > WORLD - 26) { ship.x = WORLD - 26; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < 26) { ship.y = 26; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > WORLD - 26) { ship.y = WORLD - 26; ship.vy = -Math.abs(ship.vy) * 0.4; }

  for (const rock of S.world.rocks) {
    const dx = ship.x - rock.x, dy = ship.y - rock.y;
    const d = Math.hypot(dx, dy);
    const min = rock.r + 13;
    if (d < min && d > 0.001) {
      const nx = dx / d, ny = dy / d;
      ship.x = rock.x + nx * min;
      ship.y = rock.y + ny * min;
      const speed = Math.hypot(ship.vx, ship.vy);
      if (speed > 55) {
        ship.hull = Math.max(0, ship.hull - Math.min(15, speed * 0.05));
        logLine("hull strike, " + Math.round(speed) + " m/s", "#ff5d73");
      }
      ship.vx = -ship.vx * 0.42;
      ship.vy = -ship.vy * 0.42;
    }
  }

  if (ship.hull <= 0) collapse("HULL LOST");
}

let last = 0;
function loop(now) {
  S.t0 = now;
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  step(dt);
  const n = nearestSite();
  frame(ship, S.world, S.t0, thrusting(), n ? n.site : null, n ? n.dist : 0);
  refresh(ship, S, SECTORS[S.sectorIndex].name);
  requestAnimationFrame(loop);
}

const titleEl = document.getElementById("title");
const startBtn = document.getElementById("startbtn");
if (startBtn) {
  startBtn.addEventListener("click", () => {
    titleEl.style.display = "none";
    document.body.classList.remove("titled");
    reset();
  });
}

reset();
requestAnimationFrame(loop);

// a small hook so a headless check can drive the same code the player drives
window.__kestrel = {
  get ship() { return ship; },
  get world() { return S.world; },
  get data() { return S.data; },
  get over() { return S.over; },
  scan,
  reset,
  press(code, on) { keys[code] = on; },
  start() {
    if (titleEl) titleEl.style.display = "none";
    document.body.classList.remove("titled");
    reset();
  },
};
