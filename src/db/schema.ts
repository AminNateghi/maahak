import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { DEFAULT_FONT_FAMILY, type FontFamily } from "@/lib/fonts";

export const profile = sqliteTable("profile", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  heightCm: real("height_cm").notNull(),
  initialWeightKg: real("initial_weight_kg").notNull(),
  lastPeriodStart: text("last_period_start").notNull(),
  averageCycleDays: integer("average_cycle_days").notNull(),
  periodDurationDays: integer("period_duration_days").notNull(),
  regularity: text("regularity").notNull(),
  premenstrualExperience: text("premenstrual_experience").notNull(),
  pregnancyIntent: text("pregnancy_intent").notNull(),
  healthConditions: text("health_conditions").notNull(),
  fontFamily: text("font_family")
    .$type<FontFamily>()
    .notNull()
    .default(DEFAULT_FONT_FAMILY),
  cycleNotificationsEnabled: integer("cycle_notifications_enabled", {
    mode: "boolean",
  })
    .notNull()
    .default(true),
  notifyPeriodDayBefore: integer("notify_period_day_before", {
    mode: "boolean",
  })
    .notNull()
    .default(true),
  notifyPeriodDayOf: integer("notify_period_day_of", { mode: "boolean" })
    .notNull()
    .default(true),
  notifyPmsDayBefore: integer("notify_pms_day_before", { mode: "boolean" })
    .notNull()
    .default(true),
  notifyPmsDayOf: integer("notify_pms_day_of", { mode: "boolean" })
    .notNull()
    .default(true),
  cycleReminderTime: text("cycle_reminder_time").notNull().default("07:30"),
  hygieneReminderEnabled: integer("hygiene_reminder_enabled", {
    mode: "boolean",
  })
    .notNull()
    .default(false),
  hygieneReminderIntervalHours: integer("hygiene_reminder_interval_hours")
    .notNull()
    .default(4),
  createdAt: text("created_at").notNull(),
});

export const periodStarts = sqliteTable("period_starts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  startDate: integer("start_date", { mode: "timestamp" }).notNull(),
  endDate: text("end_date"),
  createdAt: text("created_at").notNull(),
});

export const dailyLogs = sqliteTable("daily_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  logDate: text("log_date").notNull().unique(),
  mood: text("mood").notNull(),
  symptoms: text("symptoms").notNull(),
  symptomIntensity: integer("symptom_intensity"),
  note: text("note").notNull().default(""),
  createdAt: text("created_at").notNull(),
});

export const weightEntries = sqliteTable("weight_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  entryDate: text("entry_date").notNull().unique(),
  weightKg: real("weight_kg").notNull(),
  createdAt: text("created_at").notNull(),
});

export const bloodPressureEntries = sqliteTable("blood_pressure_entries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  entryDate: text("entry_date").notNull(),
  entryTime: text("entry_time").notNull(),
  systolic: integer("systolic").notNull(),
  diastolic: integer("diastolic").notNull(),
  context: text("context").notNull().default("none"),
  note: text("note").notNull().default(""),
  createdAt: text("created_at").notNull(),
});

export const medicationReminders = sqliteTable("medication_reminders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  medicationName: text("medication_name").notNull(),
  intervalHours: integer("interval_hours").notNull(),
  firstDoseAt: text("first_dose_at").notNull(),
  notificationId: text("notification_id").notNull(),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull(),
});

export type Profile = typeof profile.$inferSelect;
export type NewProfile = typeof profile.$inferInsert;
export type DailyLog = typeof dailyLogs.$inferSelect;
export type WeightEntry = typeof weightEntries.$inferSelect;
export type BloodPressureEntry = typeof bloodPressureEntries.$inferSelect;
export type MedicationReminder = typeof medicationReminders.$inferSelect;
