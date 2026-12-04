import { router, useNavigation } from "expo-router";
import { ArrowRightIcon, CheckIcon } from "lucide-react-native";
import { useLayoutEffect } from "react";
import { Pressable, View } from "react-native";
import fa from "@/i18n/fa.json";
import { FONT_FAMILIES, type FontFamily } from "@/lib/fonts";
import { Card, Heading, Page, Text, Toast } from "@/ui";
import { useFontFamily } from "@/ui/font-context";
import { IconButton } from "@/ui/icon-button";
import { Colors } from "@/ui/theme";

export default function SettingsScreen() {
  const navigation = useNavigation();
  const { fontFamily, setFontFamily } = useFontFamily();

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
      <Heading
        title={fa.settings.fontTitle}
        subtitle={fa.settings.fontDescription}
      />
      <Card>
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
    </Page>
  );
}
