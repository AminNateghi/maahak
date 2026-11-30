import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { ArrowRightIcon, CheckIcon } from "lucide-react-native";
import { useEffect, useLayoutEffect, useState } from "react";
import { getDailyLog, saveDailyLog } from "@/db/repository";
import fa from "@/i18n/fa.json";
import { toIsoDate } from "@/lib/dates";
import { QueryKeys } from "@/lib/query-keys";
import { type SymptomName, symptomGroups } from "@/lib/symptoms";
import {
  Button,
  Card,
  ChoiceGroup,
  DateField,
  Field,
  Notice,
  Page,
  Text,
  Toast,
} from "@/ui";
import { IconButton } from "@/ui/icon-button";
import { Colors } from "@/ui/theme";

export default function DailyLogScreen() {
  const navigation = useNavigation();
  const params = useLocalSearchParams<{ date?: string }>();
  const queryClient = useQueryClient();
  const today = toIsoDate();
  const [date, setDate] = useState(params.date ?? today);
  const [mood, setMood] = useState<string>("");
  const [symptoms, setSymptoms] = useState<SymptomName[]>([]);
  const [symptomIntensity, setSymptomIntensity] = useState("0");
  const [note, setNote] = useState("");
  const { data: existing } = useQuery({
    queryKey: QueryKeys.dailyLogsByDate(date),
    queryFn: () => getDailyLog(date),
  });
  const saveMutation = useMutation({
    mutationFn: () =>
      saveDailyLog({
        logDate: date,
        mood,
        symptoms,
        symptomIntensity: Number(symptomIntensity),
        note,
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: QueryKeys.dailyLogs }),
        queryClient.invalidateQueries({
          queryKey: QueryKeys.dailyLogsByDate(date),
        }),
      ]);
      Toast({ text: fa.log.savedMessage });
      router.navigate("/(tabs)/calendar");
    },
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: fa.log.title,
      headerTitleAlign: "center",
      tabBarStyle: {
        display: "none",
      },
      headerLeft: () => (
        <IconButton
          icon={<CheckIcon />}
          onPress={() => saveMutation.mutate()}
        />
      ),
      headerRight: () => (
        <IconButton
          icon={<ArrowRightIcon />}
          onPress={() => router.navigate("/(tabs)/calendar")}
        />
      ),
    });
  }, [navigation, saveMutation.mutate]);

  useEffect(() => {
    setMood(existing?.mood ?? "");
    setSymptoms(
      existing ? (JSON.parse(existing.symptoms) as SymptomName[]) : [],
    );
    setSymptomIntensity(String(existing?.symptomIntensity ?? 0));
    setNote(existing?.note ?? "");
  }, [existing]);

  useEffect(() => {
    if (params.date) {
      setDate(params.date.localeCompare(today) <= 0 ? params.date : today);
    }
  }, [params.date, today]);

  return (
    <Page>
      <Notice tone="description">{fa.log.disclaimer}</Notice>
      <Card>
        <DateField
          label={fa.log.date}
          value={date}
          onChange={setDate}
          maximumDate={new Date()}
        />
      </Card>
      <Card>
        <ChoiceGroup
          label={fa.log.mood}
          options={fa.symptoms.moods}
          value={mood}
          onChange={(value) => setMood(value as string)}
        />
        <Text style={{ color: Colors.muted, fontSize: 12 }}>
          {fa.log.singleSelect}
        </Text>
      </Card>
      <Card>
        <ChoiceGroup
          label={fa.log.symptomIntensity}
          options={["0", "1", "2", "3", "4", "5"]}
          value={symptomIntensity}
          onChange={(value) => setSymptomIntensity(value as string)}
          getLabel={(value) =>
            fa.log.intensityLabels[value as "0" | "1" | "2" | "3" | "4" | "5"]
          }
        />
        <Text style={{ color: Colors.muted, fontSize: 12 }}>
          {fa.log.singleSelect}
        </Text>
      </Card>
      {Object.entries(symptomGroups).map(([group, options]) => (
        <Card key={group}>
          <ChoiceGroup
            label={group}
            options={options as readonly SymptomName[]}
            value={symptoms}
            multiple
            onChange={(value) => setSymptoms(value as SymptomName[])}
          />
          <Text style={{ color: Colors.muted, fontSize: 12 }}>
            {fa.log.multipleSelect}
          </Text>
        </Card>
      ))}
      <Field
        label={fa.log.note}
        multiline
        value={note}
        onChangeText={setNote}
        placeholder={fa.log.notePlaceholder}
      />

      {symptoms.some((symptom) =>
        fa.symptoms.medicalAlertTriggers.includes(symptom),
      ) ? (
        <Notice tone="warning">{fa.log.symptomWarning}</Notice>
      ) : null}
      {symptoms.includes(fa.symptoms.unprotectedIntercourse) ? (
        <Notice tone="warning">{fa.log.unprotectedWarning}</Notice>
      ) : null}
      <Button
        title={saveMutation.isPending ? fa.common.saving : fa.common.save}
        onPress={() => saveMutation.mutate()}
        disabled={saveMutation.isPending}
      />
      {saveMutation.isError ? (
        <Text style={{ color: Colors.danger }}>{fa.common.retry}</Text>
      ) : null}
    </Page>
  );
}
