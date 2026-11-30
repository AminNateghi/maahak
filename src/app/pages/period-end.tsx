import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { router, useNavigation } from "expo-router";
import { ArrowRightIcon } from "lucide-react-native";
import { useEffect, useLayoutEffect, useState } from "react";
import { endPeriod, listPeriodStarts } from "@/db/repository";
import fa from "@/i18n/fa.json";
import { toIsoDate } from "@/lib/dates";
import { refreshHygieneReminderNotifications } from "@/lib/notifications";
import { QueryKeys } from "@/lib/query-keys";
import { Button, Card, DateField, Notice, Page, Text, Toast } from "@/ui";
import { IconButton } from "@/ui/icon-button";
import { Colors } from "@/ui/theme";

export default function PeriodEndScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const today = toIsoDate();
  const [date, setDate] = useState(today);
  const { data: periodStarts = [] } = useQuery({
    queryKey: QueryKeys.periodStarts,
    queryFn: listPeriodStarts,
  });
  const latestStart = periodStarts[0];
  const isPeriodOpen = latestStart && !latestStart.endDate;
  const startDate = latestStart
    ? dayjs(latestStart.startDate).format("YYYY-MM-DD")
    : today;

  useEffect(() => {
    if (date < startDate) setDate(startDate);
  }, [date, startDate]);

  const endMutation = useMutation({
    mutationFn: () => endPeriod(date),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: QueryKeys.periodStarts }),
        queryClient.invalidateQueries({ queryKey: QueryKeys.profile }),
      ]);
      let reminderRefreshFailed = false;
      try {
        await refreshHygieneReminderNotifications();
      } catch (error) {
        console.error(
          "Could not refresh hygiene reminder notifications",
          error,
        );
        reminderRefreshFailed = true;
      }
      Toast({
        text: reminderRefreshFailed
          ? fa.periodEnd.savedReminderWarning
          : fa.periodEnd.savedMessage,
        type: reminderRefreshFailed ? "warning" : "success",
      });
      router.navigate("/(tabs)");
    },
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: fa.periodEnd.title,
      headerTitleAlign: "center",
      tabBarStyle: { display: "none" },
      headerLeft: () => <></>,
      headerRight: () => (
        <IconButton icon={<ArrowRightIcon />} onPress={() => router.back()} />
      ),
    });
  }, [navigation]);

  return (
    <Page>
      <Notice>{fa.periodEnd.disclaimer}</Notice>
      <Card>
        {isPeriodOpen ? (
          <>
            <DateField
              label={fa.periodEnd.date}
              value={date}
              onChange={setDate}
              minimumDate={new Date(`${startDate}T12:00:00`)}
              maximumDate={new Date()}
            />
            <Button
              title={
                endMutation.isPending ? fa.common.saving : fa.periodEnd.save
              }
              onPress={() => endMutation.mutate()}
              disabled={endMutation.isPending}
            />
            {endMutation.error ? (
              <Text style={{ color: Colors.danger }}>
                {endMutation.error.message}
              </Text>
            ) : null}
          </>
        ) : (
          <Text>{fa.periodEnd.noOpenPeriod}</Text>
        )}
      </Card>
    </Page>
  );
}
