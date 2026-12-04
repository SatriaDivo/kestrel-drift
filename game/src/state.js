// state.js - the world model: sector layout, the ship, and the run's counters.
// Nothing here touches the DOM or draws; every other file reads this.

export const WORLD = 2500;

export const SECTORS = [
  { name: "Vela Shallows", seed: 20887, sites: 7, rocks: 22, oxygen: 210, hue: 205 },
  { name: "Cinder Reach", seed: 39985, sites: 9, rocks: 34, oxygen: 190, hue: 22 },
  { name: "The Quiet Belt", seed: 12021, sites: 11, rocks: 48, oxygen: 175, hue: 288 },
];

// a full tank crosses roughly 2,900 units, and the map is 2,500 across: one refuel covers
// a clean sweep, two cover a greedy one that chases every far site for the double payout
export const TANK = 135;

export const KINDS = [
  { label: "derelict hull", data: 3, hull: -6, colour: "#ff9f68" },
  // a vent fills the tank outright: fuel is the only resource with no passive source, so
  // a partial top-up turns a bad route into an unrecoverable one. full refill keeps the
  // route a decision (where to spend it) without ever making the run unwinnable
  { label: "thermal vent", data: 2, fuel: 999, colour: "#ffd166" },
  { label: "old beacon", data: 4, colour: "#7fd1ff" },
  { label: "crystal garden", data: 5, fuel: -7, colour: "#8ef0b0" },
  { label: "mass grave", data: 7, hull: -12, colour: "#c79bff" },
];

export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSector(def) {
  const rand = rng(def.seed);
  const sites = [];
  const rocks = [];
  // gas clouds: a handful of soft blobs the renderer paints behind everything, so a
  // sector reads as a place with depth instead of an empty black field
  const clouds = [];
  for (let i = 0; i < 5; i++) {
    clouds.push({
      x: rand() * WORLD,
      y: rand() * WORLD,
      r: 420 + rand() * 520,
      hue: def.hue + (rand() - 0.5) * 46,
      alpha: 0.16 + rand() * 0.2,
    });
  }
  // three sites sit within reach of the drop point, so the first minute always has a target.
  // the closest one is always a thermal vent: fuel is the only resource with no other source,
  // and a sector whose vents all spawned far away would softlock a player who burns the tank
  // getting to them. one guaranteed vent near the drop keeps every run recoverable.
  const near = [[0.5, 0.34], [0.31, 0.55], [0.66, 0.62]];
  for (let i = 0; i < 3 && i < def.sites; i++) {
    const kind = i === 0 ? KINDS[1] : KINDS[Math.floor(rand() * KINDS.length)];
    sites.push({
      x: WORLD * near[i][0] + (rand() - 0.5) * 120,
      y: WORLD * near[i][1] + (rand() - 0.5) * 120,
      r: 16 + rand() * 8,
      kind,
      logged: false,
      name: kind.label + " " + String.fromCharCode(65 + i) + "-" + Math.floor(rand() * 900 + 100),
    });
  }
  // one more guaranteed vent among the far sites, so a long outward run can always be paid back
  const ventAt = 3 + Math.floor(rand() * Math.max(1, def.sites - 3));
  for (let i = 3; i < def.sites; i++) {
    const kind = i === ventAt ? KINDS[1] : KINDS[Math.floor(rand() * KINDS.length)];
    sites.push({
      x: 240 + rand() * (WORLD - 480),
      y: 240 + rand() * (WORLD - 480),
      r: 15 + rand() * 9,
      kind,
      logged: false,
      name: kind.label + " " + String.fromCharCode(65 + i) + "-" + Math.floor(rand() * 900 + 100),
    });
  }
  // a scatter of debris in the camera's first frame, then the rest anywhere but the drop point
  for (let i = 0; i < def.rocks; i++) {
    let x = 0, y = 0, tries = 0;
    if (i < 7) {
      const ang = rand() * 6.2832;
      const rad = 240 + rand() * 420;
      x = WORLD / 2 + Math.cos(ang) * rad * 1.35;
      y = WORLD / 2 + Math.sin(ang) * rad * 0.8;
      if (x < 60 || x > WORLD - 60) x = 120 + rand() * (WORLD - 240);
      if (y < 60 || y > WORLD - 60) y = 120 + rand() * (WORLD - 240);
    } else {
      do {
        x = rand() * WORLD;
        y = rand() * WORLD;
        tries++;
      } while (tries < 30 && Math.hypot(x - WORLD / 2, y - WORLD / 2) < 340);
    }
    rocks.push({ x, y, r: 22 + rand() * 46, spin: rand() * Math.PI, phase: rand() * 6.28 });
  }
  return { sites, rocks, clouds };
}

export const ship = { x: WORLD / 2, y: WORLD / 2, vx: 0, vy: 0, a: -Math.PI / 2, fuel: 135, hull: 100 };
export const FUEL_MAX = 135;

// the run itself: which sector, what has been logged, how much air is left
export const S = {
  sectorIndex: 0,
  world: null,
  logged: 0,
  data: 0,
  found: 0,
  t0: 0,
  over: false,
  stars: [],
  oxygen: 200,
};
