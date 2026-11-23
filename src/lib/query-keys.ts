export const QueryKeys = {
  profile: ["profile"],
  periodStarts: ["period-starts"],
  dailyLogs: ["daily-logs"],
  dailyLogsByDate: (date: string) => ["daily-log", date],
  mediationReminders: ["medication-reminders"],
  weightEntries: ["weight-entries"],
  bloodPressureEntries: ["blood-pressure-entries"],
};
