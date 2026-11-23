import assert from "node:assert/strict";
import test from "node:test";
import { estimateCycle, getCycleDayPhases } from "./cycle";

const regular = {
  averageCycleDays: 28,
  periodDurationDays: 5,
  regularity: "regular" as const,
};

test("estimates cycle day, next period, ovulation, and phases", () => {
  const result = estimateCycle("2024-03-01", "2024-03-15", regular);
  assert.ok(result);
  assert.equal(result.cycleDay, 15);
  assert.equal(result.periodStart, "2024-03-01");
  assert.equal(result.nextPeriodStart, "2024-03-29");
  assert.equal(result.ovulationDate, "2024-03-15");
  assert.equal(result.pmsStart, "2024-03-24");
  assert.equal(result.periodDates.size, 5);
  assert.equal(result.predictedPeriodDates.size, 5);
  assert.equal(result.ovulationDates.has("2024-03-15"), true);
});

test("distributes typical cycle days into distinct phases", () => {
  const phases = getCycleDayPhases(28, 5);
  assert.equal(phases.length, 28);
  assert.deepEqual(
    ["period", "ovulation", "pms", "symptomFree"].map(
      (phase) => phases.filter((day) => day === phase).length,
    ),
    [5, 5, 5, 13],
  );
  assert.equal(phases[0], "period");
  assert.equal(phases[12], "ovulation");
  assert.equal(phases[23], "pms");
});

test("gives period days priority when phases overlap in a short cycle", () => {
  const phases = getCycleDayPhases(18, 5);
  assert.deepEqual(phases.slice(0, 7), [
    "period",
    "period",
    "period",
    "period",
    "period",
    "ovulation",
    "ovulation",
  ]);
  assert.equal(phases.length, 18);
});

test("keeps a missed period visible instead of rolling the estimate forward", () => {
  const result = estimateCycle("2024-03-01", "2024-03-30", regular);
  assert.ok(result);
  assert.equal(result.cycleDay, 30);
  assert.equal(result.nextPeriodStart, "2024-03-29");
  assert.equal(result.predictedPeriodDates.has("2024-03-29"), true);
});

test("marks unknown or irregular cycles as uncertain", () => {
  const result = estimateCycle("2024-03-01", "2024-03-15", {
    ...regular,
    regularity: "unknown",
  });
  assert.equal(result?.isIrregular, true);
});

test("rejects out-of-range cycle inputs", () => {
  assert.equal(
    estimateCycle("2024-03-01", "2024-03-15", {
      ...regular,
      averageCycleDays: 15,
    }),
    null,
  );
  assert.equal(
    estimateCycle("2024-03-01", "2024-03-15", {
      ...regular,
      periodDurationDays: 11,
    }),
    null,
  );
});
