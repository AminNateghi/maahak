import { QueryClientProvider } from "@tanstack/react-query";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from "react-native-safe-area-context";
import { db } from "@/db/client";
import migrations from "@/db/migrations/migrations";
import fa from "@/i18n/fa.json";
import { refreshCycleNotifications } from "@/lib/cycle-notifications";
import {
  refreshHygieneReminderNotifications,
  refreshMedicationNotifications,
} from "@/lib/notifications";
import { queryClient } from "@/lib/query";
import { Toast } from "@/ui";
import { FontProvider } from "@/ui/font-context";
import { Colors } from "@/ui/theme";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const migration = useMigrations(db, migrations);

  const [loaded] = useFonts({
    Vazirmatn: require("@/assets/fonts/vazirmatn/Vazirmatn_wght.ttf"),
    Mikhak: require("@/assets/fonts/mikhak/Mikhak-wght.ttf"),
    Messiri: require("@/assets/fonts/messiri/ElMessiri-VariableFont_wght.ttf"),
    Ario: require("@/assets/fonts/ario/Ario-Dots1.ttf"),
    Alan: require("@/assets/fonts/alan/AlanSans-VariableFont_wght.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  useEffect(() => {
    if (!migration.success) {
      return;
    }
    refreshMedicationNotifications().catch((error: unknown) => {
      console.error("Could not refresh medication notifications", error);
      Toast({ text: fa.database.notificationRefreshMessage });
    });
    refreshCycleNotifications().catch((error: unknown) => {
      console.error("Could not refresh cycle notifications", error);
    });
    refreshHygieneReminderNotifications().catch((error: unknown) => {
      console.error("Could not refresh hygiene reminder notifications", error);
    });
  }, [migration.success]);

  if (migration.error) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          padding: 24,
          backgroundColor: Colors.blush,
          direction: "ltr",
        }}
      >
        <Text
          style={{ color: Colors.danger, lineHeight: 24, fontWeight: "bold" }}
        >
          Error On Migration:
        </Text>
        <Text
          style={{ direction: "ltr", color: Colors.danger, lineHeight: 24 }}
        >
          {migration.error.message}
        </Text>
      </View>
    );
  }
  if (!migration.success) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: Colors.blush,
        }}
      >
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardProvider>
      <SafeAreaProvider
        style={{ flex: 1 }}
        initialMetrics={initialWindowMetrics}
      >
        <QueryClientProvider client={queryClient}>
          <StatusBar style="auto" animated />
          <FontProvider>
            <Stack screenOptions={{ headerShown: false }} />
          </FontProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </KeyboardProvider>
  );
}
