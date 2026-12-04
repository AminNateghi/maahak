import { Tabs } from "expo-router";
import { useFontFamily } from "@/ui/font-context";
import { Colors } from "@/ui/theme";

export default function TabLayout() {
  const { fontFamily } = useFontFamily();

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        animation: "fade",
        headerStyle: { backgroundColor: Colors.blush },
        headerShadowVisible: false,
        headerTintColor: Colors.ink,
        headerTitleAlign: "center",
        headerTitleStyle: {
          fontFamily,
          fontSize: 16,
          fontWeight: "bold",
        },
        tabBarStyle: {
          display: "none",
        },
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="disclaimer" />
      <Tabs.Screen name="log" />
      <Tabs.Screen name="medicine" />
      <Tabs.Screen name="period-start" />
      <Tabs.Screen name="period-end" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="weight" />
      <Tabs.Screen name="blood-pressure" />
      <Tabs.Screen name="about" />
      <Tabs.Screen name="changelog" />
      <Tabs.Screen name="database" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
