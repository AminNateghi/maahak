import dayjs from "dayjs";
import { desc, eq } from "drizzle-orm";
import fa from "@/i18n/fa.json";
import { inclusiveDaysBetween, parseIsoDate, toIsoDate } from "@/lib/dates";
import type { FontFamily } from "@/lib/fonts";
import { db } from "./client";
import {
  bloodPressureEntries,
  dailyLogs,
  medicationReminders,
  type NewProfile,
  type Profile,
  periodStarts,
  profile,
  weightEntries,
} from "./schema";

export type CycleNotificationSettings = Pick<
  Profile,
  | "cycleNotificationsEnabled"
  | "cycleReminderTime"
  | "notifyPeriodDayBefore"
  | "notifyPeriodDayOf"
  | "notifyPmsDayBefore"
  | "notifyPmsDayOf"
  | "hygieneReminderEnabled"
  | "hygieneReminderIntervalHours"
>;

export async function getProfile() {
  const [row] = await db.select().from(profile).limit(1);
  return row ?? null;
}

export async function saveProfile(value: Omit<NewProfile, "id">) {
  await db.transaction(async (tx) => {
    const [current] = await tx.select().from(profile).limit(1);
    if (current) {
      await tx.update(profile).set(value).where(eq(profile.id, current.id));
    } else {
      await tx.insert(profile).values(value);
    }
    await tx
      .insert(periodStarts)
      .values({
        startDate: dayjs(value.lastPeriodStart).toDate(),
        createdAt: value.createdAt,
      })
      .onConflictDoNothing();
    await tx
      .insert(weightEntries)
      .values({
        entryDate: toIsoDate(),
        weightKg: value.initialWeightKg,
        createdAt: value.createdAt,
      })
      .onConflictDoUpdate({
        target: weightEntries.entryDate,
        set: { weightKg: value.initialWeightKg, createdAt: value.createdAt },
      });
  });
}

export async function updateCycleNotificationSettings(
  value: CycleNotificationSettings,
) {
  await db.transaction(async (tx) => {
    const [current] = await tx.select().from(profile).limit(1);
    if (!current) {
      throw new Error("Profile not found");
    }

    await tx.update(profile).set(value).where(eq(profile.id, current.id));
  });
}

export async function updateProfileDetails(
  value: Pick<
    NewProfile,
    | "name"
    | "age"
    | "heightCm"
    | "averageCycleDays"
    | "periodDurationDays"
    | "regularity"
  >,
) {
  await db.transaction(async (tx) => {
    const [current] = await tx.select().from(profile).limit(1);
    if (!current) {
      throw new Error("Profile not found");
    }

    await tx.update(profile).set(value).where(eq(profile.id, current.id));
  });
}

export async function updateProfileFontFamily(fontFamily: FontFamily) {
  await db.transaction(async (tx) => {
    const [current] = await tx.select().from(profile).limit(1);
    if (!current) {
      throw new Error("Profile not found");
    }

    await tx
      .update(profile)
      .set({ fontFamily })
      .where(eq(profile.id, current.id));
  });
}

export async function listPeriodStarts() {
  return db
    .select()
    .from(periodStarts)
    .orderBy(desc(periodStarts.startDate))
    .all();
}

export async function addPeriodStart(startDate: string) {
  await db.transaction(async (tx) => {
    await tx
      .insert(periodStarts)
      .values({
        startDate: dayjs(startDate).toDate(),
        createdAt: new Date().toISOString(),
      })
      .onConflictDoNothing();
    const [current] = await tx.select().from(profile).limit(1);
    if (current && startDate > current.lastPeriodStart) {
      await tx
        .update(profile)
        .set({ lastPeriodStart: startDate })
        .where(eq(profile.id, current.id));
    }
  });
}

export async function endPeriod(endDate: string) {
  await db.transaction(async (tx) => {
    const [current] = await tx
      .select()
      .from(periodStarts)
      .orderBy(desc(periodStarts.startDate))
      .limit(1);
    if (!current) throw new Error("No period start has been recorded");
    if (current.endDate) throw new Error(fa.periodEnd.alreadyEnded);

    const startDate = dayjs(current.startDate).format("YYYY-MM-DD");
    const parsedEndDate = parseIsoDate(endDate);
    if (!parsedEndDate || endDate > toIsoDate()) {
      throw new Error(fa.periodEnd.invalidDate);
    }
    const durationDays = inclusiveDaysBetween(startDate, endDate);
    if (durationDays < 1 || durationDays > 10) {
      throw new Error(fa.periodEnd.durationRange);
    }

    await tx
      .update(periodStarts)
      .set({ endDate })
      .where(eq(periodStarts.id, current.id));
    const [currentProfile] = await tx.select().from(profile).limit(1);
    if (currentProfile) {
      await tx
        .update(profile)
        .set({ periodDurationDays: durationDays })
        .where(eq(profile.id, currentProfile.id));
    }
  });
}

export async function listDailyLogs() {
  return db.select().from(dailyLogs).orderBy(desc(dailyLogs.logDate)).all();
}

export async function getDailyLog(date: string) {
  const [row] = await db
    .select()
    .from(dailyLogs)
    .where(eq(dailyLogs.logDate, date))
    .limit(1);
  return row ?? null;
}

export async function saveDailyLog(input: {
  logDate: string;
  mood: string;
  symptoms: string[];
  symptomIntensity: number;
  note: string;
}) {
  const existing = await getDailyLog(input.logDate);
  const value = {
    ...input,
    symptoms: JSON.stringify(input.symptoms),
    createdAt: new Date().toISOString(),
  };
  if (existing) {
    await db.update(dailyLogs).set(value).where(eq(dailyLogs.id, existing.id));
  } else {
    await db.insert(dailyLogs).values(value);
  }
}

export async function listWeightEntries() {
  return db.select().from(weightEntries).orderBy(weightEntries.entryDate).all();
}

export async function saveWeightEntry(entryDate: string, weightKg: number) {
  await db
    .insert(weightEntries)
    .values({ entryDate, weightKg, createdAt: new Date().toISOString() })
    .onConflictDoUpdate({
      target: weightEntries.entryDate,
      set: { weightKg, createdAt: new Date().toISOString() },
    });
}

export async function deleteWeight(id: number) {
  await db.delete(weightEntries).where(eq(weightEntries.id, id));
}

export async function listBloodPressureEntries() {
  return db
    .select()
    .from(bloodPressureEntries)
    .orderBy(
      bloodPressureEntries.entryDate,
      bloodPressureEntries.entryTime,
      bloodPressureEntries.id,
    )
    .all();
}

export async function saveBloodPressureEntry(input: {
  entryDate: string;
  entryTime: string;
  systolic: number;
  diastolic: number;
  context: string;
  note: string;
}) {
  await db.insert(bloodPressureEntries).values({
    ...input,
    createdAt: new Date().toISOString(),
  });
}

export async function deleteBloodPressureEntry(id: number) {
  await db.delete(bloodPressureEntries).where(eq(bloodPressureEntries.id, id));
}

export async function listReminders() {
  return db
    .select()
    .from(medicationReminders)
    .orderBy(desc(medicationReminders.createdAt))
    .all();
}

export async function saveReminder(input: {
  medicationName: string;
  intervalHours: number;
  firstDoseAt: string;
  notificationId: string;
}) {
  const [row] = await db
    .insert(medicationReminders)
    .values({
      ...input,
      enabled: true,
      createdAt: new Date().toISOString(),
    })
    .returning({ id: medicationReminders.id });
  return row.id;
}

export async function updateReminderNotifications(
  id: number,
  notificationId: string,
) {
  await db
    .update(medicationReminders)
    .set({ notificationId })
    .where(eq(medicationReminders.id, id));
}

export async function deleteReminder(id: number) {
  await db.delete(medicationReminders).where(eq(medicationReminders.id, id));
}

export async function deleteAllHealthData() {
  await db.transaction(async (tx) => {
    await tx.delete(medicationReminders);
    await tx.delete(bloodPressureEntries);
    await tx.delete(weightEntries);
    await tx.delete(dailyLogs);
    await tx.delete(periodStarts);
    await tx.delete(profile);
  });
}
