// hud.js - every DOM write and the discovery log. The only file that touches the page.
import { FUEL_MAX } from "./state.js";

const el = {
  mode: document.getElementById("mode"),
  fuel: document.getElementById("fuelv"),
  fuelBar: document.getElementById("fuelbar"),
  hull: document.getElementById("hullv"),
  hullBar: document.getElementById("hullbar"),
  airBar: document.getElementById("airbar"),
  oxygenMax: 200,
  site: document.getElementById("sitev"),
  data: document.getElementById("datav"),
  sector: document.getElementById("sectv"),
  log: document.getElementById("loglist"),
  banner: document.getElementById("banner"),
  bannerTitle: document.getElementById("bt"),
  bannerText: document.getElementById("bs"),
  clock: document.getElementById("clockv"),
};

export function logLine(text, colour) {
  const li = document.createElement("li");
  li.textContent = text;
  if (colour) li.style.color = colour;
  el.log.prepend(li);
  while (el.log.children.length > 11) el.log.lastElementChild.remove();
}

export function clearLog(text) {
  el.log.innerHTML = "";
  const li = document.createElement("li");
  li.textContent = text;
  el.log.append(li);
}

export function refresh(ship, S, sectorName) {
  // fuel is stored in units up to FUEL_MAX; the HUD speaks in percent so the bar and the
  // number always agree, whatever the tank size is
  const fuelPct = Math.max(0, Math.min(100, (ship.fuel / FUEL_MAX) * 100));
  el.fuel.textContent = Math.round(fuelPct) + "%";
  el.fuelBar.style.width = fuelPct + "%";
  el.hull.textContent = Math.round(ship.hull) + "%";
  el.hullBar.style.width = Math.max(0, Math.min(100, ship.hull)) + "%";
  el.site.textContent = S.found + " / " + (S.world ? S.world.sites.length : 0);
  el.data.textContent = S.data;
  el.sector.textContent = sectorName || "-";
  el.mode.textContent = S.over ? "idle" : "survey";
  if (el.clock) el.clock.textContent = Math.max(0, Math.round(S.oxygen)) + "s";
  // air is the only resource that ends the run by itself, so it gets a bar of its own.
  // measured against the sector's starting oxygen, not a constant, so a full bar means
  // "as much as this sector gave you"
  if (el.airBar) {
    const airMax = (S.airStart || el.oxygenMax);
    el.airBar.style.width = Math.max(0, Math.min(100, (S.oxygen / airMax) * 100)) + "%";
  }
}

export function banner(title, text) {
  el.banner.style.display = "block";
  el.bannerTitle.textContent = title;
  el.bannerText.textContent = text;
}

export function hideBanner() {
  el.banner.style.display = "none";
}
