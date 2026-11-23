import { useMutation, useQuery } from "@tanstack/react-query";
import { router, useNavigation } from "expo-router";
import { ArrowRightIcon, TrashIcon } from "lucide-react-native";
import { useLayoutEffect, useState } from "react";
import { View } from "react-native";
import { deleteReminder, listReminders, saveReminder } from "@/db/repository";
import fa from "@/i18n/fa.json";
import { formatMessage } from "@/i18n/format";
import { jalaliDateLabel, localTimeLabel, toIsoDate } from "@/lib/dates";
import {
  cancelMedicationNotifications,
  scheduleMedication,
} from "@/lib/notifications";
import { queryClient } from "@/lib/query";
import { QueryKeys } from "@/lib/query-keys";
import {
  Button,
  Card,
  ChoiceGroup,
  Colors,
  DateField,
  Field,
  Page,
  Styles,
  Text,
  TimeField,
  Toast,
} from "@/ui";
import { ConfirmationDialog } from "@/ui/confirmation-dialog";
import { IconButton } from "@/ui/icon-button";

const intervals = ["4", "6", "8", "12", "24"] as const;

export default function MedicineScreen() {
  const navigation = useNavigation();
  const [deleteDialog, setDeleteDialog] = useState<{
    id: number;
    notificationId: string;
    visible: boolean;
  }>({ id: 0, notificationId: "", visible: false });
  const [medication, setMedication] = useState("");
  const [interval, setInterval] = useState<string>("8");
  const [firstDate, setFirstDate] = useState(toIsoDate());
  const [firstTime, setFirstTime] = useState("09:00");

  useLayoutEffect(() => {
    navigation.setOptions({
      title: fa.medicine.title,
      headerLeft: () => <></>,
      headerRight: () => (
        <IconButton icon={<ArrowRightIcon />} onPress={() => router.back()} />
      ),
    });
  }, [navigation]);

  const { data: reminders = [] } = useQuery({
    queryKey: QueryKeys.mediationReminders,
    queryFn: listReminders,
  });
  const addMutation = useMutation({
    mutationFn: async () => {
      const name = medication.trim();
      if (!name) throw new Error(fa.medicine.reminderNameRequired);
      if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(firstTime))
        throw new Error(fa.medicine.invalidTime);
      const intervalHours = Number(interval);
      const firstDoseAt = new Date(
        `${firstDate}T${firstTime}:00`,
      ).toISOString();
      const notificationId = await scheduleMedication(
        name,
        intervalHours,
        firstDoseAt,
      );
      try {
        await saveReminder({
          medicationName: name,
          intervalHours,
          firstDoseAt,
          notificationId,
        });
      } catch (error) {
        await cancelMedicationNotifications(notificationId);
        throw error;
      }
    },
    onSuccess: async () => {
      setMedication("");
      await queryClient.invalidateQueries({
        queryKey: QueryKeys.mediationReminders,
      });
      Toast({ text: fa.common.saved });
    },
  });
  const removeMutation = useMutation({
    mutationFn: async (record: { id: number; notificationId: string }) => {
      await cancelMedicationNotifications(record.notificationId);
      await deleteReminder(record.id);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: QueryKeys.mediationReminders }),
  });

  return (
    <Page>
      <Card>
        <Text style={Styles.sectionTitle}>
          {fa.medicine.medicationReminder}
        </Text>
        <Field
          label={fa.medicine.medicationName}
          value={medication}
          onChangeText={setMedication}
          placeholder={fa.medicine.medicationPlaceholder}
        />
        <ChoiceGroup
          label={fa.medicine.repeatEvery}
          options={intervals}
          value={interval}
          onChange={(value) => setInterval(value as string)}
        />
        <DateField
          label={fa.medicine.firstDoseDate}
          value={firstDate}
          onChange={setFirstDate}
        />
        <TimeField
          label={fa.medicine.firstDoseTime}
          value={firstTime}
          onChange={setFirstTime}
        />
        <Button
          title={addMutation.isPending ? fa.common.saving : fa.common.save}
          onPress={() => addMutation.mutate()}
          disabled={addMutation.isPending || !medication.trim()}
        />
        {addMutation.error ? (
          <Text style={{ color: Colors.danger }}>
            {addMutation.error.message}
          </Text>
        ) : null}
      </Card>
      <Card>
        <Text style={Styles.sectionTitle}>{fa.medicine.activeReminders}</Text>
        {reminders.length ? (
          reminders.map((reminder) => (
            <View
              key={reminder.id}
              style={{
                gap: 8,
                paddingVertical: 8,
                borderBottomWidth: 1,
                borderBottomColor: Colors.border,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text
                  style={{
                    color: Colors.ink,
                    fontWeight: "700",
                    flex: 1,
                  }}
                >
                  {reminder.medicationName}
                </Text>
                <IconButton
                  icon={<TrashIcon color={Colors.primary} />}
                  onPress={() =>
                    setDeleteDialog({
                      id: reminder.id,
                      notificationId: reminder.notificationId,
                      visible: true,
                    })
                  }
                />
              </View>

              <Text style={{ color: Colors.muted, flex: 1 }}>
                {formatMessage(fa.medicine.everyHours, {
                  hours: reminder.intervalHours,
                  date: jalaliDateLabel(new Date(reminder.firstDoseAt)),
                  time: localTimeLabel(new Date(reminder.firstDoseAt)),
                })}
              </Text>
            </View>
          ))
        ) : (
          <Text style={Styles.subtitle}>{fa.medicine.noReminders}</Text>
        )}
        {removeMutation.error ? (
          <Text style={{ color: Colors.danger }}>
            {formatMessage(fa.medicine.deleteReminderFailed, {
              error: removeMutation.error.message,
            })}
          </Text>
        ) : null}
      </Card>
      <ConfirmationDialog
        visible={deleteDialog.visible}
        message={fa.medicine.deleteReminderQuestion}
        onConfirm={() => removeMutation.mutate(deleteDialog)}
        onCancel={() =>
          setDeleteDialog({ id: 0, notificationId: "", visible: false })
        }
      />
    </Page>
  );
}
