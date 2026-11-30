import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router, useNavigation } from "expo-router";
import { ArrowRightIcon } from "lucide-react-native";
import { useEffect, useLayoutEffect, useState } from "react";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
import { View } from "react-native";
import { z } from "zod";
import {
  type CycleNotificationSettings,
  getProfile,
  updateCycleNotificationSettings,
  updateProfileDetails,
} from "@/db/repository";
import fa from "@/i18n/fa.json";
import { formatMessage } from "@/i18n/format";
import { refreshCycleNotifications } from "@/lib/cycle-notifications";
import { jalaliDateLabel, toPersianDigits } from "@/lib/dates";
import { refreshHygieneReminderNotifications } from "@/lib/notifications";
import { QueryKeys } from "@/lib/query-keys";
import {
  Button,
  Card,
  ChoiceGroup,
  Field,
  Notice,
  Page,
  SwitchRow,
  Text,
  TimeField,
  Toast,
} from "@/ui";
import DeleteAllRecords from "@/ui/delete-all-records";
import { IconButton } from "@/ui/icon-button";
import { Colors, Styles } from "@/ui/theme";

const regularityOptions = ["regular", "irregular", "unknown"] as const;

const editSchema = z.object({
  name: z.string().trim().min(1, fa.onboarding.validation.nameRequired),
  age: z
    .string()
    .regex(/^\d+$/, fa.onboarding.validation.ageNumber)
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(10, { error: fa.onboarding.validation.ageRange })
        .max(100, { error: fa.onboarding.validation.ageRange }),
    ),
  heightCm: z
    .string()
    .regex(/^\d+(\.\d+)?$/, fa.onboarding.validation.heightNumber)
    .transform(Number)
    .pipe(
      z
        .number()
        .min(70, { error: fa.onboarding.validation.heightRange })
        .max(250, { error: fa.onboarding.validation.heightRange }),
    ),
  currentWeight: z
    .string()
    .regex(/^\d+(\.\d+)?$/, fa.onboarding.validation.weightNumber)
    .transform(Number)
    .pipe(
      z.number().min(20, fa.weight.weightRange).max(300, fa.weight.weightRange),
    ),
  regularity: z.enum(regularityOptions),
  cycleLength: z
    .string()
    .regex(/^\d+$/, fa.onboarding.validation.cycleInterval)
    .transform(Number)
    .pipe(z.number().int().min(18).max(45)),
  periodDuration: z
    .string()
    .regex(/^\d+$/, fa.onboarding.validation.periodDuration)
    .transform(Number)
    .pipe(z.number().int().min(1).max(10)),
});

type EditFormInput = z.input<typeof editSchema>;
type EditFormOutput = z.output<typeof editSchema>;

export default function ProfileScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [notificationRefreshError, setNotificationRefreshError] = useState<
    string | null
  >(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<EditFormInput, unknown, EditFormOutput>({
    resolver: zodResolver(editSchema),
    mode: "onChange",
  });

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
      title: fa.profile.title,
      headerTitleAlign: "center",
      tabBarStyle: {
        display: "none",
      },
      headerLeft: () => <></>,
      headerRight: () => (
        <IconButton icon={<ArrowRightIcon />} onPress={() => router.back()} />
      ),
    });
  }, [navigation]);

  const editMutation = useMutation({
    mutationFn: (value: EditFormOutput) =>
      updateProfileDetails({
        name: value.name,
        age: value.age,
        heightCm: value.heightCm,
        regularity: value.regularity,
        averageCycleDays: value.cycleLength,
        periodDurationDays: value.periodDuration,
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: QueryKeys.profile }),
        queryClient.invalidateQueries({ queryKey: QueryKeys.weightEntries }),
      ]);
      try {
        await refreshCycleNotifications();
      } catch (error) {
        console.error("Could not refresh cycle notifications", error);
      }
      setEditing(false);
    },
  });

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

  const startEditing = () => {
    if (!user) return;
    reset({
      name: user.name,
      age: String(user.age),
      heightCm: String(user.heightCm),
      currentWeight: String(user.initialWeightKg),
      regularity:
        user.regularity === "regular" || user.regularity === "irregular"
          ? user.regularity
          : "unknown",
      cycleLength: String(user.averageCycleDays),
      periodDuration: String(user.periodDurationDays),
    });
    editMutation.reset();
    setEditing(true);
  };

  const cancelEditing = () => {
    editMutation.reset();
    setEditing(false);
  };

  const saveEdits: SubmitHandler<EditFormOutput> = (value) => {
    editMutation.mutate(value);
  };

  return (
    <Page>
      {user ? (
        <Card>
          {editing ? (
            <>
              <Text style={Styles.sectionTitle}>{fa.profile.initialInfo}</Text>
              <Controller
                control={control}
                name="name"
                render={({ field }) => (
                  <Field
                    label={fa.onboarding.name}
                    value={field.value}
                    onChangeText={field.onChange}
                    error={errors.name?.message}
                  />
                )}
              />
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Controller
                    control={control}
                    name="age"
                    render={({ field }) => (
                      <Field
                        label={fa.onboarding.age}
                        keyboardType="number-pad"
                        value={field.value}
                        onChangeText={field.onChange}
                        error={errors.age?.message}
                      />
                    )}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Controller
                    control={control}
                    name="heightCm"
                    render={({ field }) => (
                      <Field
                        label={fa.onboarding.height}
                        keyboardType="decimal-pad"
                        value={field.value}
                        onChangeText={field.onChange}
                        error={errors.heightCm?.message}
                      />
                    )}
                  />
                </View>
              </View>
              <Controller
                control={control}
                name="cycleLength"
                render={({ field }) => (
                  <Field
                    label={fa.profile.cycleLength}
                    keyboardType="number-pad"
                    value={field.value}
                    onChangeText={field.onChange}
                    error={errors.cycleLength?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="periodDuration"
                render={({ field }) => (
                  <Field
                    label={fa.profile.periodDuration}
                    keyboardType="number-pad"
                    value={field.value}
                    onChangeText={field.onChange}
                    error={errors.periodDuration?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="regularity"
                render={({ field }) => (
                  <ChoiceGroup
                    label={fa.profile.regularity}
                    options={regularityOptions}
                    value={field.value}
                    onChange={field.onChange}
                    getLabel={(value) => fa.onboarding.regularity[value]}
                  />
                )}
              />
              <ProfileRow
                label={fa.profile.lastPeriod}
                value={jalaliDateLabel(
                  new Date(`${user.lastPeriodStart}T12:00:00`),
                )}
              />
              {editMutation.error ? (
                <Text style={{ color: Colors.danger }}>
                  {formatMessage(fa.profile.editFailed, {
                    error: editMutation.error.message,
                  })}
                </Text>
              ) : null}
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Button
                    title={fa.common.cancel}
                    secondary
                    disabled={editMutation.isPending}
                    onPress={cancelEditing}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Button
                    title={
                      editMutation.isPending ? fa.common.saving : fa.common.save
                    }
                    disabled={!isValid || editMutation.isPending}
                    onPress={handleSubmit(saveEdits)}
                  />
                </View>
              </View>
            </>
          ) : (
            <>
              <Text style={Styles.sectionTitle}>{fa.profile.initialInfo}</Text>
              <ProfileRow label={fa.onboarding.name} value={user.name} />
              <ProfileRow
                label={fa.onboarding.age}
                value={formatMessage(fa.profile.ageYears, {
                  age: toPersianDigits(user.age),
                })}
              />
              <ProfileRow
                label={fa.onboarding.height}
                value={formatMessage(fa.profile.height, {
                  height: toPersianDigits(user.heightCm),
                })}
              />
              <ProfileRow
                label={fa.onboarding.currentWeight}
                value={formatMessage(fa.profile.initialWeight, {
                  weight: toPersianDigits(user.initialWeightKg),
                })}
              />
              <ProfileRow
                label={fa.profile.regularity}
                value={
                  fa.profile[
                    user.regularity === "regular" ||
                    user.regularity === "irregular"
                      ? user.regularity
                      : "unknown"
                  ]
                }
              />
              <ProfileRow
                label={fa.profile.cycleLength}
                value={`${toPersianDigits(user.averageCycleDays)} ${fa.common.days}`}
              />
              <ProfileRow
                label={fa.profile.periodDuration}
                value={`${toPersianDigits(user.periodDurationDays)} ${fa.common.days}`}
              />
              <ProfileRow
                label={fa.profile.lastPeriod}
                value={jalaliDateLabel(
                  new Date(`${user.lastPeriodStart}T12:00:00`),
                )}
              />
              <Button title={fa.common.edit} secondary onPress={startEditing} />
            </>
          )}
        </Card>
      ) : null}

      {!editing && notificationSettings ? (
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
          <View style={Styles.separator} />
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
              notificationMutation.isPending ? fa.common.saving : fa.common.save
            }
            disabled={!notificationsDirty || notificationMutation.isPending}
            onPress={saveNotificationSettings}
          />
        </Card>
      ) : null}

      {!editing && <DeleteAllRecords />}
    </Page>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={{ color: Colors.muted }}>{label}</Text>
      <Text style={{ color: Colors.ink, fontWeight: "600" }}>{value}</Text>
    </View>
  );
}
