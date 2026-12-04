import { useQuery } from "@tanstack/react-query";
import { router, useNavigation } from "expo-router";
import { MenuIcon } from "lucide-react-native";
import { Fragment, useLayoutEffect } from "react";
import { View } from "react-native";
import Svg, { Circle, Line, Polyline, Text as SvgText } from "react-native-svg";
import { getProfile, listDailyLogs, listPeriodStarts } from "@/db/repository";
import fa from "@/i18n/fa.json";
import { formatMessage } from "@/i18n/format";
import {
  getCurrentCycleComparison,
  getCycleLengths,
  getMoodPattern,
} from "@/lib/cycle-insights";
import { jalaliDateLabel, toIsoDate, toPersianDigits } from "@/lib/dates";
import { QueryKeys } from "@/lib/query-keys";
import { Card, Notice, Page, Text } from "@/ui";
import { useFontFamily } from "@/ui/font-context";
import { IconButton } from "@/ui/icon-button";
import { Colors, Styles } from "@/ui/theme";

const chartWidth = 320;
const chartHeight = 180;

export default function TrendsScreen() {
  const navigation = useNavigation();
  const { fontFamily } = useFontFamily();

  const { data: user } = useQuery({
    queryKey: QueryKeys.profile,
    queryFn: getProfile,
  });
  const { data: periodStarts = [] } = useQuery({
    queryKey: QueryKeys.periodStarts,
    queryFn: listPeriodStarts,
  });
  const { data: dailyLogs = [] } = useQuery({
    queryKey: QueryKeys.dailyLogs,
    queryFn: listDailyLogs,
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: fa.statistics.title,
      headerTitleAlign: "center",
      headerLeft: () => null,
      headerRight: () => (
        <IconButton
          icon={<MenuIcon />}
          onPress={() => router.navigate("/pages")}
        />
      ),
    });
  }, [navigation]);

  const today = toIsoDate();
  const cycleLengths = getCycleLengths(periodStarts, today);
  const cycleComparison = getCurrentCycleComparison(periodStarts, today);
  const intensityEntries = dailyLogs
    .filter(
      (entry): entry is typeof entry & { symptomIntensity: number } =>
        entry.symptomIntensity !== null,
    )
    .slice()
    .sort((left, right) => left.logDate.localeCompare(right.logDate))
    .slice(-12)
    .map((entry) => ({
      key: entry.logDate,
      label: jalaliDateLabel(new Date(`${entry.logDate}T12:00:00`), "D/M"),
      value: entry.symptomIntensity,
    }));
  const moodPattern = getMoodPattern(dailyLogs);

  return (
    <Page>
      <Notice tone="description">{fa.statistics.subtitle}</Notice>
      <Card>
        <Text style={Styles.sectionTitle}>
          {fa.statistics.cycleLengthTitle}
        </Text>
        {cycleLengths.length ? (
          <>
            <TrendLineChart
              fontFamily={fontFamily}
              values={cycleLengths.map((entry) => ({
                key: entry.startDate,
                label: jalaliDateLabel(
                  new Date(`${entry.startDate}T12:00:00`),
                  "D/M",
                ),
                value: entry.lengthDays,
              }))}
              referenceValue={user?.averageCycleDays}
            />
            {user ? (
              <Text style={Styles.subtitle}>
                {formatMessage(fa.statistics.cycleLengthReference, {
                  days: toPersianDigits(user.averageCycleDays),
                })}
              </Text>
            ) : null}
          </>
        ) : (
          <Text style={Styles.subtitle}>{fa.statistics.noCycleLengths}</Text>
        )}
        {cycleComparison ? (
          <View style={{ gap: 5 }}>
            {cycleComparison.latestCompletedDays !== null &&
            cycleComparison.averagePreviousDays !== null ? (
              <>
                <Text style={{ color: Colors.ink }}>
                  {formatMessage(fa.statistics.currentCycleComparison, {
                    day: toPersianDigits(cycleComparison.currentCycleDay),
                    average: toPersianDigits(
                      cycleComparison.averagePreviousDays.toFixed(0),
                    ),
                  })}
                </Text>
                <Text style={Styles.subtitle}>
                  {formatMessage(fa.statistics.previousCycleComparison, {
                    latest: toPersianDigits(
                      cycleComparison.latestCompletedDays,
                    ),
                    average: toPersianDigits(
                      cycleComparison.averagePreviousDays.toFixed(0),
                    ),
                  })}
                </Text>
              </>
            ) : (
              <>
                <Text style={{ color: Colors.ink }}>
                  {formatMessage(fa.statistics.currentCycleComparison, {
                    day: toPersianDigits(cycleComparison.currentCycleDay),
                    average: "—",
                  })}
                </Text>
                <Text style={Styles.subtitle}>
                  {fa.statistics.needMoreCycles}
                </Text>
              </>
            )}
          </View>
        ) : null}
      </Card>
      <Card>
        <Text style={Styles.sectionTitle}>
          {fa.statistics.symptomIntensityTitle}
        </Text>
        {intensityEntries.length ? (
          <>
            <TrendLineChart
              fontFamily={fontFamily}
              values={intensityEntries}
              minValue={0}
              maxValue={5}
            />
            <Text style={Styles.subtitle}>
              {fa.statistics.symptomIntensityScale}
            </Text>
          </>
        ) : (
          <Text style={Styles.subtitle}>
            {fa.statistics.noSymptomIntensity}
          </Text>
        )}
      </Card>
      <Card>
        <Text style={Styles.sectionTitle}>
          {fa.statistics.moodPatternTitle}
        </Text>
        {moodPattern.length ? (
          <View style={{ gap: 10 }}>
            {moodPattern.slice(0, 6).map(({ mood, count }) => (
              <View
                key={mood}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Text style={{ color: Colors.ink, width: 94 }}>{mood}</Text>
                <View
                  style={{
                    height: 10,
                    width: `${(count / moodPattern[0].count) * 100}%`,
                    maxWidth: 180,
                    borderRadius: 5,
                    backgroundColor: Colors.roseDark,
                  }}
                />
                <Text style={{ color: Colors.muted }}>
                  {toPersianDigits(count)}
                </Text>
              </View>
            ))}
            <Text style={Styles.subtitle}>
              {fa.statistics.moodPatternDescription}
            </Text>
          </View>
        ) : (
          <Text style={Styles.subtitle}>{fa.statistics.noMoodPattern}</Text>
        )}
      </Card>
    </Page>
  );
}

function TrendLineChart({
  fontFamily,
  values,
  minValue,
  maxValue,
  referenceValue,
}: {
  fontFamily: string;
  values: { key: string; label: string; value: number }[];
  minValue?: number;
  maxValue?: number;
  referenceValue?: number;
}) {
  const valuesMin = Math.min(...values.map(({ value }) => value));
  const valuesMax = Math.max(...values.map(({ value }) => value));
  const minimum = minValue ?? Math.min(valuesMin, referenceValue ?? valuesMin);
  const maximum = maxValue ?? Math.max(valuesMax, referenceValue ?? valuesMax);
  const span = maximum - minimum || 1;
  const xFor = (index: number) =>
    values.length === 1
      ? chartWidth / 2
      : 24 + (index * (chartWidth - 48)) / (values.length - 1);
  const yFor = (value: number) =>
    chartHeight - 34 - ((value - minimum) / span) * (chartHeight - 60);
  const points = values
    .map(({ value }, index) => `${xFor(index)},${yFor(value)}`)
    .join(" ");

  return (
    <Svg
      width="100%"
      height={chartHeight}
      viewBox={`0 0 ${chartWidth} ${chartHeight}`}
    >
      <Line
        x1="12"
        y1={chartHeight - 28}
        x2={chartWidth - 12}
        y2={chartHeight - 28}
        stroke={Colors.border}
      />
      {referenceValue !== undefined ? (
        <Line
          x1="12"
          y1={yFor(referenceValue)}
          x2={chartWidth - 12}
          y2={yFor(referenceValue)}
          stroke={Colors.muted}
          strokeDasharray="4 4"
        />
      ) : null}
      <Polyline
        points={points}
        fill="none"
        stroke={Colors.primary}
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {values.map(({ key, label, value }, index) => (
        <Fragment key={key}>
          <Circle
            cx={xFor(index)}
            cy={yFor(value)}
            r="4"
            fill={Colors.primary}
          />
          <SvgText
            x={xFor(index)}
            y={chartHeight - 8}
            fill={Colors.muted}
            fontSize="9"
            textAnchor="middle"
            fontFamily={fontFamily}
          >
            {label}
          </SvgText>
        </Fragment>
      ))}
      <SvgText
        x="16"
        y="13"
        fill={Colors.muted}
        fontSize="10"
        fontFamily={fontFamily}
      >
        {toPersianDigits(maximum)}
      </SvgText>
      <SvgText
        x="16"
        y={chartHeight - 36}
        fill={Colors.muted}
        fontSize="10"
        fontFamily={fontFamily}
      >
        {toPersianDigits(minimum)}
      </SvgText>
    </Svg>
  );
}
