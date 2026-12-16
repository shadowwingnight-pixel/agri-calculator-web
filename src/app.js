import { CALCULATORS, configFor } from "./calculator-config.js";
import { seedRate, plantPopulation, fertilizerRequirement, npk, areaConversion, irrigationRequirement, yieldEstimation, sprayCalculation } from "./calculations.js";
import { readForm } from "./validation.js";

const grid = document.querySelector("#calculator-grid");
const workspace = document.querySelector("#workspace");
const panel = document.querySelector("#calculator-panel");
const title = document.querySelector("#workspace-title");
const subtitle = document.querySelector("#workspace-subtitle");
const workspaceIcon = document.querySelector("#workspace-icon");
const runners = { "seed-rate": seedRate, "plant-population": plantPopulation, fertilizer: fertilizerRequirement, npk, area: areaConversion, irrigation: irrigationRequirement, yield: yieldEstimation, spray: sprayCalculation };

// Simple line icons (24×24, stroked with currentColor).
const svg = paths => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  "seed-rate": svg('<path d="M12 3c4 3 6 7 6 10a6 6 0 0 1-12 0c0-3 2-7 6-10Z"/><path d="M12 10v8"/>'),
  "plant-population": svg('<path d="M4 20h16"/><path d="M7 20v-5"/><path d="M7 15c0-2 1.5-3.5 4-3.5 0 2.5-1.5 3.5-4 3.5Z"/><path d="M17 20v-5"/><path d="M17 15c0-2-1.5-3.5-4-3.5 0 2.5 1.5 3.5 4 3.5Z"/><path d="M12 20V8"/><path d="M12 8c0-2.5 2-4.5 5-4.5 0 3-2 4.5-5 4.5Z"/>'),
  fertilizer: svg('<path d="M7 4h10l-1 3H8L7 4Z"/><path d="M8 7c-2 2-3 4-3 7v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4c0-3-1-5-3-7"/><path d="M9.5 14h5"/>'),
  npk: svg('<path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 15h9"/>'),
  area: svg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h3M4 14h3M9 4v3M14 4v3"/>'),
  irrigation: svg('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>'),
  yield: svg('<path d="M12 21V8"/><path d="M12 8c-2-1-3-3-3-5 2 1 3 3 3 5Z"/><path d="M12 8c2-1 3-3 3-5-2 1-3 3-3 5Z"/><path d="M12 13c-2-1-3.5-3-3.5-5 2 1 3.5 3 3.5 5Z"/><path d="M12 13c2-1 3.5-3 3.5-5-2 1-3.5 3-3.5 5Z"/><path d="M12 18c-2-1-3.5-3-3.5-5 2 1 3.5 3 3.5 5Z"/><path d="M12 18c2-1 3.5-3 3.5-5-2 1-3.5 3-3.5 5Z"/>'),
  spray: svg('<path d="M8 9h7v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9Z"/><path d="M10 9V6h3v3"/><path d="M13 6h3l1 2"/><path d="M19 4.5h.01M20.5 7h.01M19 9.5h.01"/>'),
};
const escapeHtml = text => String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function card(item) {
  const n = String(CALCULATORS.indexOf(item) + 1).padStart(2, "0");
  return `<button class="tool-card" type="button" data-tool="${item.id}" aria-label="Open ${item.title} calculator"><span class="tool-top"><span class="tool-icon">${ICONS[item.id]}</span><span class="tool-number">${n}</span></span><strong>${item.title}</strong><small>${item.short}</small><span class="tool-action">Open Calculator <span aria-hidden="true">→</span></span></button>`;
}
grid.innerHTML = CALCULATORS.map(card).join("");

function fieldHtml(field) {
  const id = `field-${field.key}`;
  if (field.type === "select") return `<div class="field"><label for="${id}">${field.label}</label><select id="${id}" name="${field.key}">${field.options.map(option => `<option ${option === field.default ? "selected" : ""}>${option}</option>`).join("")}</select></div>`;
  const unit = field.unit === "area" ? "in selected unit" : field.unit;
  return `<div class="field"><label for="${id}">${field.label}</label><div class="input-wrap"><input id="${id}" name="${field.key}" type="number" inputmode="decimal" step="any" value="${field.default}" placeholder="e.g. ${field.default}" aria-describedby="${id}-unit"><span class="unit" id="${id}-unit">${unit}</span></div></div>`;
}

function openTool(id, { scroll = true } = {}) {
  const item = configFor(id);
  if (!item) return;
  workspace.hidden = false;
  title.textContent = item.title;
  subtitle.textContent = item.description;
  workspaceIcon.innerHTML = ICONS[item.id];
  panel.innerHTML = `<form class="calc-form" id="active-form" novalidate><div class="form-fields">${item.fields.map(fieldHtml).join("")}</div><button class="btn btn-primary calculate-btn" type="submit">Calculate <span aria-hidden="true">→</span></button><div class="error-box" id="error-box" role="alert" hidden></div></form><div class="result-box" id="result-box" aria-live="polite"><div class="result-placeholder">Enter your values and press <b>Calculate</b> to see the result here.</div></div><div class="formula-box"><p class="formula-label">How it's calculated</p><code>${item.formula}</code><p>Planning estimate only. Use soil tests, local agronomy recommendations, irrigation design information and product labels for final decisions.</p></div>`;
  const form = document.querySelector("#active-form");
  form.addEventListener("submit", event => { event.preventDefault(); calculate(item, form); });
  document.querySelectorAll(".tool-card").forEach(c => c.classList.toggle("selected", c.dataset.tool === id));
  if (history.replaceState) history.replaceState(null, "", `#${id}`);
  if (scroll) { workspace.scrollIntoView({ behavior: "smooth", block: "start" }); title.focus({ preventScroll: true }); }
}

function backToCalculators() {
  if (history.replaceState) history.replaceState(null, "", "#calculators");
  const current = document.querySelector(".tool-card.selected");
  document.querySelector("#calculators").scrollIntoView({ behavior: "smooth", block: "start" });
  if (current) current.focus({ preventScroll: true });
}

function fmt(value, digits = 2) { return new Intl.NumberFormat("en-IN", { maximumFractionDigits: digits }).format(value); }
function calculate(item, form) {
  const error = document.querySelector("#error-box"); const result = document.querySelector("#result-box"); error.hidden = true;
  form.querySelectorAll(".invalid").forEach(el => el.classList.remove("invalid"));
  try {
    const output = runners[item.id](readForm(form, item));
    const rows = {
      "seed-rate": [["Required seed", `${fmt(output.requiredKg)} kg`], ["In tonnes", `${fmt(output.requiredTonnes, 3)} tonnes`], ["Adjusted rate", `${fmt(output.adjustedRate)} kg/ha`]],
      "plant-population": [["Approximate plant population", `${fmt(output.population, 0)} plants`], ["Field area", `${fmt(output.areaM2)} m²`], ["Space per plant", `${fmt(output.spacingM2, 4)} m²`]],
      fertilizer: [["Required fertilizer", `${fmt(output.totalKg)} kg`], ["In tonnes", `${fmt(output.totalTonnes, 3)} tonnes`], ["Converted area", `${fmt(output.areaHa, 4)} ha`]],
      npk: [["Total fertilizer product", `${fmt(output.totalProductKg)} kg`], ["N supplied", `${fmt(output.nitrogenKg)} kg`], ["P₂O₅ supplied", `${fmt(output.phosphateKg)} kg`], ["K₂O supplied", `${fmt(output.potashKg)} kg`]],
      area: [["Converted area", `${fmt(output.result, 6)}`]],
      irrigation: [["Water requirement", `${fmt(output.grossLitres, 0)} litres`], ["In cubic metres", `${fmt(output.grossM3, 2)} m³`], ["Net crop water", `${fmt(output.netLitres, 0)} litres`]],
      yield: [["Expected production", `${fmt(output.totalTonnes, 3)} tonnes`], ["In kilograms", `${fmt(output.totalKg, 1)} kg`], ["Converted area", `${fmt(output.areaHa, 4)} ha`]],
      spray: [["Product per tank", `${fmt(output.productPerTank)} mL or g`], ["Field spray volume", `${fmt(output.totalSprayLitres)} L`], ["Estimated tank fills", `${fmt(output.tankFills, 2)}`], ["Total product", `${fmt(output.totalProduct)} mL or g`]],
    }[item.id];
    if (item.id === "area") rows[0][0] = `Converted area (${form.elements.target.value})`;
    result.innerHTML = `<div class="result-heading"><small>${rows[0][0]}</small><p class="result-value">${rows[0][1]}</p></div>${rows.length > 1 ? `<dl class="result-rows">${rows.slice(1).map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>` : ""}`;
    result.classList.add("has-result");
  } catch (err) {
    // Highlight any fields named in the validation message, then show it in plain words.
    item.fields.forEach(field => { if (err.message.includes(field.label.split(" (")[0])) form.elements[field.key]?.closest(".field")?.classList.add("invalid"); });
    error.innerHTML = `<b>Please check your inputs.</b> ${escapeHtml(err.message)}`; error.hidden = false;
    result.classList.remove("has-result");
    result.innerHTML = `<div class="result-placeholder">Correct the highlighted inputs to see your result.</div>`;
  }
}

grid.addEventListener("click", event => { const c = event.target.closest("[data-tool]"); if (c) openTool(c.dataset.tool); });
document.querySelector("#back-button").addEventListener("click", backToCalculators);

// Deep links such as index.html#npk open that calculator directly (handy for QR codes).
const initial = location.hash.slice(1);
if (configFor(initial)) openTool(initial, { scroll: false }), workspace.scrollIntoView();

// Offline support: cache the site after the first visit (only works over http/https, not file://).
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
