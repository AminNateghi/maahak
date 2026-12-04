import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router, useNavigation } from "expo-router";
import { ArrowRightIcon, CheckIcon } from "lucide-react-native";
import { useEffect, useLayoutEffect, useState } from "react";
import { Pressable, View } from "react-native";
import {
  type CycleNotificationSettings,
  getProfile,
  updateCycleNotificationSettings,
} from "@/db/repository";
import fa from "@/i18n/fa.json";
import { formatMessage } from "@/i18n/format";
import { refreshCycleNotifications } from "@/lib/cycle-notifications";
import { FONT_FAMILIES, type FontFamily } from "@/lib/fonts";
import { refreshHygieneReminderNotifications } from "@/lib/notifications";
import { QueryKeys } from "@/lib/query-keys";
import {
  Button,
  Card,
  ChoiceGroup,
  Heading,
  Notice,
  Page,
  SwitchRow,
  Text,
  TimeField,
  Toast,
} from "@/ui";
import { useFontFamily } from "@/ui/font-context";
import { IconButton } from "@/ui/icon-button";
import { Colors, Styles } from "@/ui/theme";

export default function SettingsScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { fontFamily, setFontFamily } = useFontFamily();
  const [notificationRefreshError, setNotificationRefreshError] = useState<
    string | null
  >(null);
  const { data: user } = useQuery({
    queryKey: QueryKeys.profile,
    queryFn: getProfile,
  });
  const [notificationSettings, setNotificationSettings] =
    useState<CycleNotificationSettings | null>(null);

  useEffect(() => {
    if (!user) return;
    setNotificationSettings({
      cycleNotificationsEnabled: user.cycleNotificationsEnabled,
      cycleReminderTime: user.cycleReminderTime,
      notifyPeriodDayBefore: user.notifyPeriodDayBefore,
      notifyPeriodDayOf: user.notifyPeriodDayOf,
      notifyPmsDayBefore: user.notifyPmsDayBefore,
      notifyPmsDayOf: user.notifyPmsDayOf,
      hygieneReminderEnabled: user.hygieneReminderEnabled,
      hygieneReminderIntervalHours: user.hygieneReminderIntervalHours,
    });
  }, [user]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: fa.settings.title,
      headerTitleAlign: "center",
      tabBarStyle: {
        display: "none",
      },
      headerRight: () => (
        <IconButton icon={<ArrowRightIcon />} onPress={() => router.back()} />
      ),
      headerLeft: () => null,
    });
  }, [navigation]);

  const notificationMutation = useMutation({
    mutationFn: (value: CycleNotificationSettings) =>
      updateCycleNotificationSettings(value),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QueryKeys.profile });
      try {
        await Promise.all([
          refreshCycleNotifications(),
          refreshHygieneReminderNotifications(),
        ]);
        setNotificationRefreshError(null);
        Toast({ text: fa.common.saved });
      } catch (error) {
        console.error("Could not refresh notifications", error);
        setNotificationRefreshError(
          error instanceof Error ? error.message : String(error),
        );
      }
    },
  });

  const notificationsDirty =
    !!user &&
    !!notificationSettings &&
    (notificationSettings.cycleNotificationsEnabled !==
      user.cycleNotificationsEnabled ||
      notificationSettings.cycleReminderTime !== user.cycleReminderTime ||
      notificationSettings.notifyPeriodDayBefore !==
        user.notifyPeriodDayBefore ||
      notificationSettings.notifyPeriodDayOf !== user.notifyPeriodDayOf ||
      notificationSettings.notifyPmsDayBefore !== user.notifyPmsDayBefore ||
      notificationSettings.notifyPmsDayOf !== user.notifyPmsDayOf ||
      notificationSettings.hygieneReminderEnabled !==
        user.hygieneReminderEnabled ||
      notificationSettings.hygieneReminderIntervalHours !==
        user.hygieneReminderIntervalHours);

  const saveNotificationSettings = () => {
    if (!notificationSettings) return;
    notificationMutation.mutate(notificationSettings);
  };

  function updateNotificationSetting<K extends keyof CycleNotificationSettings>(
    key: K,
    value: CycleNotificationSettings[K],
  ) {
    setNotificationSettings((current) =>
      current ? { ...current, [key]: value } : current,
    );
  }

  const selectFont = async (font: FontFamily) => {
    if (font === fontFamily) return;
    try {
      await setFontFamily(font);
    } catch (error) {
      console.error("Could not save the font preference", error);
      Toast({ type: "error", text: fa.settings.fontSaveError });
    }
  };

  return (
    <Page>
      <Card>
        <Text style={Styles.sectionTitle}>{fa.settings.fontTitle}</Text>
        <Text style={Styles.subtitle}>{fa.settings.fontDescription}</Text>
        {FONT_FAMILIES.map((font) => {
          const selected = font === fontFamily;
          return (
            <Pressable
              key={font}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => selectFont(font)}
              style={{
                minHeight: 68,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 14,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: selected ? Colors.primary : Colors.border,
                backgroundColor: selected ? Colors.rose : Colors.white,
              }}
            >
              <View style={{ gap: 2 }}>
                <Text style={{ color: Colors.ink, fontWeight: "700" }}>
                  {font}
                </Text>
                <Text style={{ color: Colors.muted, fontFamily: font }}>
                  {fa.settings.fontSample}
                </Text>
              </View>
              {selected ? <CheckIcon size={20} color={Colors.primary} /> : null}
            </Pressable>
          );
        })}
      </Card>
      {notificationSettings ? (
        <>
          <Card>
            <Text style={Styles.sectionTitle}>
              {fa.profile.notificationsTitle}
            </Text>
            <Text style={Styles.subtitle}>
              {fa.profile.notificationsDescription}
            </Text>
            <SwitchRow
              label={fa.profile.cycleNotifications}
              value={notificationSettings.cycleNotificationsEnabled}
              onValueChange={(value) =>
                updateNotificationSetting("cycleNotificationsEnabled", value)
              }
            />
            <TimeField
              label={fa.profile.notificationsTime}
              value={notificationSettings.cycleReminderTime}
              onChange={(time) =>
                updateNotificationSetting("cycleReminderTime", time)
              }
              disabled={!notificationSettings.cycleNotificationsEnabled}
            />
            <View style={Styles.separator} />
            <SwitchRow
              label={fa.profile.periodDayBefore}
              value={notificationSettings.notifyPeriodDayBefore}
              onValueChange={(value) =>
                updateNotificationSetting("notifyPeriodDayBefore", value)
              }
              disabled={!notificationSettings.cycleNotificationsEnabled}
            />
            <SwitchRow
              label={fa.profile.periodDayOf}
              value={notificationSettings.notifyPeriodDayOf}
              onValueChange={(value) =>
                updateNotificationSetting("notifyPeriodDayOf", value)
              }
              disabled={!notificationSettings.cycleNotificationsEnabled}
            />
            <SwitchRow
              label={fa.profile.pmsDayBefore}
              value={notificationSettings.notifyPmsDayBefore}
              onValueChange={(value) =>
                updateNotificationSetting("notifyPmsDayBefore", value)
              }
              disabled={!notificationSettings.cycleNotificationsEnabled}
            />
            <SwitchRow
              label={fa.profile.pmsDayOf}
              value={notificationSettings.notifyPmsDayOf}
              onValueChange={(value) =>
                updateNotificationSetting("notifyPmsDayOf", value)
              }
              disabled={!notificationSettings.cycleNotificationsEnabled}
            />
          </Card>
          <Card>
            <Text style={Styles.sectionTitle}>
              {fa.profile.hygieneReminderTitle}
            </Text>
            <Text style={Styles.subtitle}>
              {fa.profile.hygieneReminderDescription}
            </Text>
            <SwitchRow
              label={fa.profile.hygieneReminder}
              value={notificationSettings.hygieneReminderEnabled}
              onValueChange={(value) =>
                updateNotificationSetting("hygieneReminderEnabled", value)
              }
            />
            <ChoiceGroup
              label={fa.profile.hygieneReminderInterval}
              options={["2", "3", "4", "6"]}
              value={String(notificationSettings.hygieneReminderIntervalHours)}
              onChange={(value) =>
                updateNotificationSetting(
                  "hygieneReminderIntervalHours",
                  Number(value),
                )
              }
              getLabel={(value) => `${value} ${fa.common.hours}`}
            />
            {!notificationSettings.cycleNotificationsEnabled ? (
              <Notice tone="neutral">
                {fa.profile.notificationsDisabledHint}
              </Notice>
            ) : null}
            {notificationMutation.error ? (
              <Text style={{ color: Colors.danger }}>
                {formatMessage(fa.profile.notificationsSaveFailed, {
                  error: notificationMutation.error.message,
                })}
              </Text>
            ) : null}
            {notificationRefreshError ? (
              <Text style={{ color: Colors.danger }}>
                {formatMessage(fa.profile.notificationsSaveFailed, {
                  error: notificationRefreshError,
                })}
              </Text>
            ) : null}
            <Button
              title={
                notificationMutation.isPending
                  ? fa.common.saving
                  : fa.common.save
              }
              disabled={!notificationsDirty || notificationMutation.isPending}
              onPress={saveNotificationSettings}
            />
          </Card>
        </>
      ) : null}
    </Page>
  );
}
