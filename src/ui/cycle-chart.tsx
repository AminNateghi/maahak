import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import fa from "@/i18n/fa.json";
import { type CycleDayPhase, getCycleDayPhases } from "@/lib/cycle";
import { toPersianDigits } from "@/lib/dates";
import { Text } from "./text";
import { Colors, Styles } from "./theme";

const chartSize = 208;
const chartCenter = chartSize / 2;
const ringRadius = 76;
const ringWidth = 22;
const circumference = 2 * Math.PI * ringRadius;

const phaseColors: Record<CycleDayPhase, string> = {
  period: Colors.roseDark,
  ovulation: Colors.lavenderDark,
  pms: Colors.peachDark,
  symptomFree: Colors.border,
};

const phaseLabels: Record<CycleDayPhase, string> = {
  period: fa.home.cycleChart.period,
  ovulation: fa.home.cycleChart.ovulation,
  pms: fa.home.cycleChart.pms,
  symptomFree: fa.home.cycleChart.symptomFree,
};

export function CycleChart({
  cycleLength,
  periodDurationDays,
}: {
  cycleLength: number;
  periodDurationDays: number;
}) {
  const phases = getCycleDayPhases(cycleLength, periodDurationDays);
  const segments = phases.reduce<
    { phase: CycleDayPhase; start: number; length: number }[]
  >((result, phase, index) => {
    const previous = result[result.length - 1];
    if (previous?.phase === phase) {
      previous.length += 1;
    } else {
      result.push({ phase, start: index, length: 1 });
    }
    return result;
  }, []);
  const phaseOrder: CycleDayPhase[] = [
    "period",
    "ovulation",
    "pms",
    "symptomFree",
  ];
  const legend = phaseOrder.map((phase) => {
    const days = phases.flatMap((day, index) =>
      day === phase ? [index + 1] : [],
    );
    return {
      phase,
      count: days.length,
      ranges: getDayRanges(days),
    };
  });
  const accessibilityLabel = legend
    .map(
      ({ phase, count, ranges }) =>
        `${phaseLabels[phase]}: ${toPersianDigits(count)}، ${ranges}`,
    )
    .join("؛ ");

  return (
    <View style={{ width: "100%", alignItems: "center", gap: 12 }}>
      <Text style={Styles.sectionTitle}>{fa.home.cycleChart.title}</Text>
      <View
        accessible
        accessibilityLabel={accessibilityLabel}
        style={{ width: chartSize, height: chartSize }}
      >
        <Svg width={chartSize} height={chartSize}>
          {segments.map(({ phase, start, length }) => {
            const arcLength = (circumference * length) / cycleLength;
            return (
              <Circle
                key={`${phase}-${start}`}
                cx={chartCenter}
                cy={chartCenter}
                r={ringRadius}
                fill="none"
                stroke={phaseColors[phase]}
                strokeWidth={ringWidth}
                strokeDasharray={`${arcLength} ${circumference - arcLength}`}
                strokeDashoffset={(-circumference * start) / cycleLength}
                transform={`rotate(-90 ${chartCenter} ${chartCenter})`}
              />
            );
          })}
        </Svg>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: Colors.ink, fontSize: 32, fontWeight: "800" }}>
            {toPersianDigits(cycleLength)}
          </Text>
          <Text style={{ color: Colors.muted, fontSize: 13 }}>
            {fa.common.days}
          </Text>
        </View>
      </View>
      <View style={{ width: "100%", gap: 9 }}>
        {legend.map(({ phase, count, ranges }) => (
          <View
            key={phase}
            style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
          >
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: phaseColors[phase],
              }}
            />
            <Text style={{ flex: 1, color: Colors.ink, fontSize: 13 }}>
              {phaseLabels[phase]}
            </Text>
            <Text style={{ color: Colors.muted, fontSize: 12 }}>
              {fa.home.cycleChart.daysSummary
                .replace("{count}", toPersianDigits(count))
                .replace("{range}", ranges)}
            </Text>
          </View>
        ))}
      </View>
      <Text style={[Styles.subtitle, { fontSize: 12, textAlign: "center" }]}>
        {fa.home.cycleChart.estimate}
      </Text>
    </View>
  );
}

function getDayRanges(days: number[]): string {
  if (days.length === 0) return "—";

  const ranges: string[] = [];
  let start = days[0];
  let end = start;

  for (const day of days.slice(1)) {
    if (day === end + 1) {
      end = day;
    } else {
      ranges.push(formatRange(start, end));
      start = day;
      end = day;
    }
  }
  ranges.push(formatRange(start, end));
  return ranges.join("، ");
}

function formatRange(start: number, end: number): string {
  return toPersianDigits(start === end ? `${start}` : `${start}–${end}`);
}
