import { daysBetween, toIsoDate } from "./dates";

type PeriodStart = { startDate: Date | string };

export type CycleLengthEntry = {
  startDate: string;
  lengthDays: number;
};

export function getCycleLengths(
  periodStarts: PeriodStart[],
  today: string,
): CycleLengthEntry[] {
  const starts = [
    ...new Set(
      periodStarts
        .map(({ startDate }) => toIsoDate(startDate))
        .filter((date) => date <= today),
    ),
  ].sort();

  return starts.slice(0, -1).map((startDate, index) => ({
    startDate,
    lengthDays: daysBetween(startDate, starts[index + 1]),
  }));
}

export function getCurrentCycleComparison(
  periodStarts: PeriodStart[],
  today: string,
) {
  const starts = [
    ...new Set(
      periodStarts
        .map(({ startDate }) => toIsoDate(startDate))
        .filter((date) => date <= today),
    ),
  ].sort();
  if (!starts.length) return null;

  const completedLengths = starts
    .slice(0, -1)
    .map((startDate, index) => daysBetween(startDate, starts[index + 1]));
  const averagePreviousDays = completedLengths.length
    ? completedLengths.reduce((sum, length) => sum + length, 0) /
      completedLengths.length
    : null;

  return {
    currentCycleDay: daysBetween(starts[starts.length - 1], today) + 1,
    latestCompletedDays: completedLengths.at(-1) ?? null,
    averagePreviousDays,
  };
}

export function getMoodPattern(dailyLogs: { mood: string }[]) {
  const counts = new Map<string, number>();
  for (const { mood } of dailyLogs) {
    if (mood) counts.set(mood, (counts.get(mood) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([mood, count]) => ({ mood, count }))
    .sort(
      (left, right) =>
        right.count - left.count || left.mood.localeCompare(right.mood),
    );
}
