// render.js - reads the world and paints it. Owns the canvas, the star parallax,
// the site rings, the rocks, the ship silhouette and both overlays.
import { WORLD } from "./state.js";

let ctx = null;
let W = 0, H = 0, dpr = 1;
let stars = [];

export function attach(canvas) {
  ctx = canvas.getContext("2d");
  return ctx;
}

export function resize(canvas) {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = canvas.clientWidth || 1280;
  H = canvas.clientHeight || 720;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

export function size() {
  return { W, H };
}

export function seedStars(count) {
  stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({ x: Math.random() * WORLD, y: Math.random() * WORLD, z: 0.2 + Math.random() * 0.8 });
  }
}

function drawStars(camX, camY) {
  for (const s of stars) {
    const z = s.z;
    let sx = (s.x - camX * z) % W;
    let sy = (s.y - camY * z) % H;
    if (sx < 0) sx += W;
    if (sy < 0) sy += H;
    ctx.globalAlpha = 0.2 + z * 0.65;
    ctx.fillStyle = "#9fc2e8";
    const sz = z > 0.72 ? 2 : 1;
    ctx.fillRect(sx, sy, sz, sz);
  }
  ctx.globalAlpha = 1;
}

function drawSites(world, t0) {
  const pulse = 0.5 + 0.5 * Math.sin(t0 * 0.0018);
  for (const site of world.sites) {
    const col = site.logged ? "#33526f" : site.kind.colour;
    const rr = site.r + (site.logged ? 0 : pulse * 7);
    if (!site.logged) {
      const glow = ctx.createRadialGradient(site.x, site.y, 1, site.x, site.y, rr * 3.2);
      glow.addColorStop(0, site.kind.colour + "66");
      glow.addColorStop(1, site.kind.colour + "00");
      ctx.beginPath();
      ctx.arc(site.x, site.y, rr * 3.2, 0, 6.2832);
      ctx.fillStyle = glow;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(site.x, site.y, rr, 0, 6.2832);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.globalAlpha = site.logged ? 0.3 : 0.9;
    ctx.stroke();
    ctx.globalAlpha = site.logged ? 0.14 : 0.34;
    ctx.fillStyle = col;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(site.x, site.y, 4, 0, 6.2832);
    ctx.fillStyle = col;
    ctx.fill();
    if (!site.logged) {
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = col;
      ctx.font = "10px ui-monospace, monospace";
      ctx.fillText(site.kind.label, site.x + rr + 6, site.y + 3);
      // a logged site stops shouting: fade its label out as you fly away
      ctx.globalAlpha = 1;
    }
  }
}

function rockPoints(rock) {
  // deterministic jagged silhouette: eight vertices, radius jittered off the rock's phase
  if (!rock._pts) {
    const p = [];
    let seed = rock.phase * 1000;
    const next = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let i = 0; i < 9; i++) {
      p.push(0.74 + next() * 0.42);
    }
    rock._pts = p;
  }
  return rock._pts;
}

function drawRocks(world, t0) {
  for (const rock of world.rocks) {
    const wob = 1 + 0.03 * Math.sin(t0 * 0.0009 + rock.phase);
    const pts = rockPoints(rock);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = rock.spin + (i / 8) * 6.2832;
      const rad = rock.r * pts[i] * wob;
      const x = rock.x + Math.cos(ang) * rad;
      const y = rock.y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(rock.x - rock.r, rock.y - rock.r, rock.x + rock.r, rock.y + rock.r);
    g.addColorStop(0, "#2b3d59");
    g.addColorStop(0.55, "#1c2a40");
    g.addColorStop(1, "#0f1a2b");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = "#44698f";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // one lit facet so the shape reads as a solid, not a flat disc
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = rock.spin + (i / 8) * 6.2832;
      const rad = rock.r * pts[i] * 0.58 * wob;
      const x = rock.x - rock.r * 0.16 + Math.cos(ang) * rad;
      const y = rock.y - rock.r * 0.18 + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(95,140,190,.18)";
    ctx.fill();
  }
}

function drawShip(ship, thrusting) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.a + Math.PI / 2);
  if (thrusting) {
    const flare = 26 + Math.random() * 12;
    const g = ctx.createRadialGradient(0, 16, 2, 0, 16, flare);
    g.addColorStop(0, "rgba(255,226,150,.95)");
    g.addColorStop(0.35, "rgba(255,160,60,.55)");
    g.addColorStop(1, "rgba(255,120,40,0)");
    ctx.beginPath();
    ctx.arc(0, 16, flare, 0, 6.2832);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, 14);
    ctx.lineTo(0, 24 + Math.random() * 10);
    ctx.lineTo(6, 14);
    ctx.closePath();
    ctx.fillStyle = "#ffe9a8";
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(0, -21);
  ctx.lineTo(13, 14);
  ctx.lineTo(0, 7);
  ctx.lineTo(-13, 14);
  ctx.closePath();
  ctx.fillStyle = "#eef6ff";
  ctx.fill();
  ctx.strokeStyle = "#8fdcff";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(5, 6);
  ctx.lineTo(-5, 6);
  ctx.closePath();
  ctx.fillStyle = "#1d3557";
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(ship.x, ship.y, 108, 0, 6.2832);
  ctx.strokeStyle = "rgba(127,209,255,.2)";
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawCompass(ship, target, dist) {
  if (!target) return;
  const ang = Math.atan2(target.y - ship.y, target.x - ship.x);
  const r = 62;
  const cx = ship.x + Math.cos(ang) * r;
  const cy = ship.y + Math.sin(ang) * r;
  // the needle fades as the target comes into scan range, so it never hides the site
  const near = dist <= 108;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(7, 0);
  ctx.lineTo(-4, 4.5);
  ctx.lineTo(-4, -4.5);
  ctx.closePath();
  ctx.fillStyle = target.kind.colour;
  ctx.globalAlpha = near ? 0.35 : 0.95;
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.font = "10px ui-monospace, monospace";
  ctx.fillStyle = "#6f9dc9";
  ctx.fillText(Math.round(dist) + "m", ship.x + Math.cos(ang) * (r + 12) - 10,
               ship.y + Math.sin(ang) * (r + 12) + 3);
}

function drawMinimap(ship, world) {
  const sz = 118, pad = 16;
  const x0 = W - sz - pad, y0 = H - sz - pad;
  ctx.fillStyle = "rgba(8,14,26,.78)";
  ctx.strokeStyle = "#1d3557";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.rect(x0, y0, sz, sz);
  ctx.fill();
  ctx.stroke();
  const k = sz / WORLD;
  for (const s of world.sites) {
    ctx.fillStyle = s.logged ? "#33526f" : s.kind.colour;
    ctx.beginPath();
    ctx.arc(x0 + s.x * k, y0 + s.y * k, s.logged ? 1.6 : 2.6, 0, 6.2832);
    ctx.fill();
  }
  ctx.fillStyle = "#dcecff";
  ctx.beginPath();
  ctx.arc(x0 + ship.x * k, y0 + ship.y * k, 2.4, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = "#5c86b8";
  ctx.font = "9px ui-monospace, monospace";
  ctx.fillText("SECTOR MAP", x0 + 6, y0 - 6);
}

function drawClouds(world, camX, camY) {
  // painted before the stars: big, very faint radial washes that give the sector depth.
  // they move at 0.45x the camera, so they read as a layer well behind the field.
  // position = (cloud - camera) * factor + screen centre: that keeps them anchored
  // around the ship instead of sliding off the map when the ship flies far out.
  const cx0 = W / 2;
  const cy0 = H / 2;
  for (const c of world.clouds) {
    const px = (c.x - camX) * 0.45 + cx0;
    const py = (c.y - camY) * 0.45 + cy0;
    if (px < -c.r || px > W + c.r || py < -c.r || py > H + c.r) continue;
    const g = ctx.createRadialGradient(px, py, c.r * 0.08, px, py, c.r);
    g.addColorStop(0, `hsla(${c.hue}, 68%, 52%, ${c.alpha * 2.6})`);
    g.addColorStop(0.35, `hsla(${c.hue}, 62%, 44%, ${c.alpha * 1.7})`);
    g.addColorStop(0.7, `hsla(${c.hue}, 56%, 34%, ${c.alpha * 0.8})`);
    g.addColorStop(1, `hsla(${c.hue}, 50%, 26%, 0)`);
    ctx.beginPath();
    ctx.arc(px, py, c.r, 0, 6.2832);
    ctx.fillStyle = g;
    ctx.fill();
  }
}

export function frame(ship, world, t0, thrusting, target, dist) {
  const camX = ship.x - W / 2;
  const camY = ship.y - H / 2;
  ctx.fillStyle = "#05070f";
  ctx.fillRect(0, 0, W, H);
  drawClouds(world, camX, camY);
  drawStars(camX, camY);

  ctx.save();
  ctx.translate(-camX, -camY);
  drawRocks(world, t0);
  drawSites(world, t0);
  drawShip(ship, thrusting);
  drawCompass(ship, target, dist);
  ctx.restore();

  drawMinimap(ship, world);
}
