import assert from "node:assert/strict";
import test from "node:test";
import {
  getCurrentCycleComparison,
  getCycleLengths,
  getMoodPattern,
} from "./cycle-insights";

const starts = [
  { startDate: new Date("2024-01-01T12:00:00") },
  { startDate: new Date("2024-01-29T12:00:00") },
  { startDate: new Date("2024-02-27T12:00:00") },
];

test("calculates completed cycle lengths from consecutive period starts", () => {
  assert.deepEqual(getCycleLengths(starts, "2024-03-05"), [
    { startDate: "2024-01-01", lengthDays: 28 },
    { startDate: "2024-01-29", lengthDays: 29 },
  ]);
});

test("compares the current cycle day with completed cycles", () => {
  assert.deepEqual(getCurrentCycleComparison(starts, "2024-03-05"), {
    currentCycleDay: 8,
    latestCompletedDays: 29,
    averagePreviousDays: 28.5,
  });
});

test("ignores future period starts and handles no recorded cycles", () => {
  assert.equal(getCurrentCycleComparison([], "2024-03-05"), null);
  assert.deepEqual(
    getCycleLengths([{ startDate: "2024-03-06" }], "2024-03-05"),
    [],
  );
  assert.deepEqual(
    getCurrentCycleComparison([{ startDate: "2024-03-06" }], "2024-03-05"),
    null,
  );
});

test("counts only logged moods and returns the most frequent first", () => {
  assert.deepEqual(
    getMoodPattern([
      { mood: "شاد" },
      { mood: "" },
      { mood: "آروم" },
      { mood: "شاد" },
    ]),
    [
      { mood: "شاد", count: 2 },
      { mood: "آروم", count: 1 },
    ],
  );
});
