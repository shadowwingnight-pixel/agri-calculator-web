export const AREA_TO_M2 = Object.freeze({
  "Hectare": 10_000.0,
  "Acre": 4_046.8564224,
  "Square metre": 1.0,
  "Square foot": 0.09290304,
  "Cent": 40.468564224,
});

export const AREA_UNITS = Object.freeze(Object.keys(AREA_TO_M2));

export function hectares(value, unit) {
  assertAreaUnit(unit);
  return value * AREA_TO_M2[unit] / AREA_TO_M2.Hectare;
}

export function areaInM2(value, unit) {
  assertAreaUnit(unit);
  return value * AREA_TO_M2[unit];
}

function positive(fields) {
  const invalid = Object.entries(fields).filter(([, value]) => !(Number.isFinite(value) && value > 0)).map(([label]) => label);
  if (invalid.length) throw new Error(`Enter values greater than zero for: ${invalid.join(", ")}.`);
}

function range(value, label, min, max) {
  if (!Number.isFinite(value) || value < min || value > max) throw new Error(`${label} must be between ${min} and ${max}.`);
}

function assertAreaUnit(unit) {
  if (!Object.hasOwn(AREA_TO_M2, unit)) throw new Error(`Unsupported area unit: ${unit}.`);
}

export function seedRate({ area, unit, seedRate, germination, purity }) {
  positive({ Area: area, "Recommended seed rate": seedRate, Germination: germination, "Seed purity": purity });
  range(germination, "Germination", 1, 100); range(purity, "Seed purity", 1, 100);
  const areaHa = hectares(area, unit);
  const adjustedRate = seedRate * 100 / germination * 100 / purity;
  const required = areaHa * adjustedRate;
  return { areaHa, adjustedRate, requiredKg: required, requiredTonnes: required / 1000 };
}

export function plantPopulation({ area, unit, rowSpacing, plantSpacing }) {
  positive({ Area: area, "Row spacing": rowSpacing, "Plant-to-plant spacing": plantSpacing });
  const areaM2 = areaInM2(area, unit);
  const spacingM2 = (rowSpacing / 100) * (plantSpacing / 100);
  return { areaM2, spacingM2, population: areaM2 / spacingM2 };
}

export function fertilizerRequirement({ area, unit, rate }) {
  positive({ Area: area, "Fertilizer recommendation": rate });
  const areaHa = hectares(area, unit); const totalKg = areaHa * rate;
  return { areaHa, totalKg, totalTonnes: totalKg / 1000 };
}

export function npk({ fertilizerAmount, area, unit, n, p, k }) {
  positive({ "Fertilizer application": fertilizerAmount, Area: area });
  range(n, "Nitrogen analysis", 0, 100); range(p, "Phosphate analysis", 0, 100); range(k, "Potash analysis", 0, 100);
  const areaHa = hectares(area, unit); const totalProductKg = fertilizerAmount * areaHa;
  return { areaHa, totalProductKg, nitrogenKg: totalProductKg * n / 100, phosphateKg: totalProductKg * p / 100, potashKg: totalProductKg * k / 100 };
}

export function areaConversion({ value, source, target }) {
  if (!Number.isFinite(value) || value < 0) throw new Error("Enter a value of zero or greater.");
  assertAreaUnit(source); assertAreaUnit(target);
  if (source === target) throw new Error("Choose different source and target units.");
  return { result: value * AREA_TO_M2[source] / AREA_TO_M2[target] };
}

export function irrigationRequirement({ area, unit, depth, efficiency }) {
  positive({ Area: area, "Net irrigation depth": depth, "Application efficiency": efficiency });
  range(efficiency, "Application efficiency", 1, 100);
  const areaM2 = areaInM2(area, unit); const netLitres = areaM2 * depth; const grossLitres = netLitres / (efficiency / 100);
  return { areaM2, netLitres, grossLitres, grossM3: grossLitres / 1000 };
}

export function yieldEstimation({ area, unit, yieldRate }) {
  positive({ Area: area, "Expected yield": yieldRate });
  const areaHa = hectares(area, unit); const totalTonnes = areaHa * yieldRate;
  return { areaHa, totalTonnes, totalKg: totalTonnes * 1000 };
}

export function sprayCalculation({ tankCapacity, dose, sprayVolume, area, unit }) {
  positive({ "Tank capacity": tankCapacity, "Product dose": dose, "Spray volume": sprayVolume, Area: area });
  const areaHa = hectares(area, unit); const totalSprayLitres = areaHa * sprayVolume; const productPerTank = tankCapacity * dose;
  return { areaHa, totalSprayLitres, productPerTank, tankFills: totalSprayLitres / tankCapacity, totalProduct: totalSprayLitres * dose };
}
