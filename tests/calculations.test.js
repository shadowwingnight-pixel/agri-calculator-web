import test from "node:test";
import assert from "node:assert/strict";
import { AREA_TO_M2, hectares, seedRate, plantPopulation, fertilizerRequirement, npk, areaConversion, irrigationRequirement, yieldEstimation, sprayCalculation } from "../src/calculations.js";

const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-9, `${message}: ${actual} !== ${expected}`);

test("area constants and conversions match app.py", () => {
  assert.deepEqual(AREA_TO_M2, { Hectare: 10000, Acre: 4046.8564224, "Square metre": 1, "Square foot": 0.09290304, Cent: 40.468564224 });
  close(hectares(1, "Acre"), 4046.8564224 / 10000, "acre to hectare");
  close(areaConversion({ value: 1, source: "Hectare", target: "Acre" }).result, 10000 / 4046.8564224, "hectare to acre");
  close(areaConversion({ value: 0, source: "Square metre", target: "Cent" }).result, 0, "zero area conversion");
});

test("seed rate preserves germination and purity adjustment", () => {
  const r = seedRate({ area: 1, unit: "Hectare", seedRate: 20, germination: 90, purity: 95 });
  close(r.adjustedRate, 20 * 100 / 90 * 100 / 95, "adjusted rate"); close(r.requiredKg, r.adjustedRate, "required seed");
});
test("plant population preserves centimetre conversion", () => close(plantPopulation({ area: 1, unit: "Hectare", rowSpacing: 60, plantSpacing: 30 }).population, 10000 / .6 / .3, "plant population"));
test("fertilizer requirement preserves area scaling", () => { const r = fertilizerRequirement({ area: 2, unit: "Acre", rate: 100 }); close(r.totalKg, 2 * 4046.8564224 / 10000 * 100, "fertilizer kg"); });
test("NPK preserves fertilizer-label units", () => { const r = npk({ fertilizerAmount: 100, area: 1, unit: "Hectare", n: 46, p: 0, k: 0 }); assert.deepEqual([r.nitrogenKg, r.phosphateKg, r.potashKg], [46, 0, 0]); });
test("irrigation preserves one mm per square metre equals one litre", () => { const r = irrigationRequirement({ area: 1, unit: "Hectare", depth: 25, efficiency: 75 }); close(r.netLitres, 250000, "net litres"); close(r.grossLitres, 250000 / .75, "gross litres"); });
test("yield estimation preserves tonnes per hectare", () => { const r = yieldEstimation({ area: 1, unit: "Hectare", yieldRate: 3 }); assert.equal(r.totalTonnes, 3); assert.equal(r.totalKg, 3000); });
test("spray calculation preserves decimal tank fills and dose behavior", () => {
  const tankCapacity = 15;
  const dose = 2;
  const sprayVolume = 200;
  const areaHa = 1;
  const totalSpray = areaHa * sprayVolume; // app.py: hectares(area, unit) * spray_volume
  const r = sprayCalculation({ tankCapacity, dose, sprayVolume, area: areaHa, unit: "Hectare" });
  close(r.productPerTank, tankCapacity * dose, "product per tank");
  close(r.tankFills, totalSpray / tankCapacity, "decimal tank fills");
  close(r.totalProduct, totalSpray * dose, "total product");
  assert.equal(r.tankFills, 13.333333333333334);
});

test("invalid, zero, and boundary inputs follow original behavior", () => {
  assert.throws(() => seedRate({ area: 0, unit: "Hectare", seedRate: 20, germination: 90, purity: 95 }), /greater than zero/);
  assert.throws(() => seedRate({ area: 1, unit: "Hectare", seedRate: 20, germination: 0, purity: 95 }), /greater than zero/);
  assert.throws(() => seedRate({ area: 1, unit: "Hectare", seedRate: 20, germination: 101, purity: 95 }), /between 1 and 100/);
  assert.throws(() => npk({ fertilizerAmount: 100, area: 1, unit: "Hectare", n: 100.1, p: 0, k: 0 }), /between 0 and 100/);
  assert.throws(() => irrigationRequirement({ area: 1, unit: "Hectare", depth: 25, efficiency: 0 }), /greater than zero/);
  assert.throws(() => areaConversion({ value: -1, source: "Hectare", target: "Acre" }), /zero or greater/);
  assert.throws(() => sprayCalculation({ tankCapacity: 0, dose: 2, sprayVolume: 200, area: 1, unit: "Hectare" }), /greater than zero/);
});
