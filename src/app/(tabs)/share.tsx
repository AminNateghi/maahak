import { router, useNavigation } from "expo-router";
import * as Sharing from "expo-sharing";
import { MenuIcon } from "lucide-react-native";
import { type ComponentRef, useLayoutEffect, useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { captureRef } from "react-native-view-shot";
import fa from "@/i18n/fa.json";
import { Button, IconButton, Page, Text, Toast } from "@/ui";
import { useFontFamily } from "@/ui/font-context";
import { Colors, Styles } from "@/ui/theme";

const FIGURES = [
  {
    id: "figure-1",
    source: require("./../../../assets/images/figures/figure-1.png"),
  },
  {
    id: "figure-2",
    source: require("./../../../assets/images/figures/figure-2.png"),
  },
  {
    id: "figure-3",
    source: require("./../../../assets/images/figures/figure-3.png"),
  },
  {
    id: "figure-4",
    source: require("./../../../assets/images/figures/figure-4.png"),
  },
  {
    id: "figure-5",
    source: require("./../../../assets/images/figures/figure-5.png"),
  },
  {
    id: "figure-6",
    source: require("./../../../assets/images/figures/figure-6.png"),
  },
] as const;

const BACKGROUND_COLORS = [
  { color: "#F8E8EF", label: fa.share.backgroundColors[0] },
  { color: "#FFF0E8", label: fa.share.backgroundColors[1] },
  { color: "#F0EBF7", label: fa.share.backgroundColors[2] },
  { color: "#FFFFFF", label: fa.share.backgroundColors[3] },
  { color: "#9B5475", label: fa.share.backgroundColors[4] },
] as const;

const TEXT_COLORS = [
  { color: "#352733", label: fa.share.textColors[0] },
  { color: "#78405C", label: fa.share.textColors[1] },
  { color: "#A03F50", label: fa.share.textColors[2] },
  { color: "#FFFFFF", label: fa.share.textColors[3] },
] as const;

type ModeType = "figure" | "message" | "backgroundColor" | "textColor";

const MODES: { label: string; value: ModeType }[] = [
  { label: fa.share.figure, value: "figure" },
  { label: fa.share.message, value: "message" },
  { label: fa.share.background, value: "backgroundColor" },
  { label: fa.share.textColor, value: "textColor" },
];

export default function ShareScreen() {
  const navigation = useNavigation();
  const { fontFamily } = useFontFamily();
  const pictureRef = useRef<ComponentRef<typeof View>>(null);
  const [mode, setMode] = useState<ModeType>("figure");
  const [figureIndex, setFigureIndex] = useState(1);
  const [message, setMessage] = useState(fa.share.messages[0]);
  const [backgroundColor, setBackgroundColor] = useState<string>(
    BACKGROUND_COLORS[0].color,
  );
  const [textColor, setTextColor] = useState<string>(TEXT_COLORS[0].color);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: fa.tabs.share,
      headerTitleAlign: "center",
      headerLeft: () => null,
      headerRight: () => (
        <IconButton
          icon={<MenuIcon />}
          onPress={() => router.navigate("/pages")}
        />
      ),
    });
  }, [navigation]);

  const handleShare = async () => {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Toast({ text: fa.share.sharingUnavailable, type: "error" });
        return;
      }

      const uri = await captureRef(pictureRef, {
        format: "png",
        quality: 1,
        result: "tmpfile",
      });

      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: fa.share.dialogTitle,
        UTI: "public.png",
      });
    } catch (error) {
      console.error("Failed to capture or share image:", error);
      Toast({ text: fa.share.sharingFailed, type: "error" });
    }
  };

  return (
    <Page>
      <View
        ref={pictureRef}
        collapsable={false}
        style={[styles.preview, { backgroundColor }]}
      >
        <Text style={[styles.previewMessage, { color: textColor }]}>
          {message}
        </Text>
        <Image
          source={FIGURES[figureIndex].source}
          style={styles.previewFigure}
        />
        <View style={styles.watermark}>
          <Text style={[styles.watermarkText, { color: textColor }]}>
            {fa.appName}
          </Text>
          <Image
            source={require("./../../../assets/images/maahak-icon-transparency.png")}
            style={styles.icon}
          />
        </View>
      </View>

      <View style={styles.modeButtons}>
        {MODES.map((item) => (
          <Pressable
            key={item.value}
            accessibilityRole="button"
            accessibilityState={{ selected: mode === item.value }}
            onPress={() => setMode(item.value)}
            style={[
              styles.modeButton,
              mode === item.value && styles.modeButtonSelected,
            ]}
          >
            <Text
              style={[
                styles.modeButtonText,
                mode === item.value && styles.modeButtonTextSelected,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {mode === "figure" && (
        <View style={styles.figureOptions}>
          {FIGURES.map((figure, index) => (
            <Pressable
              key={figure.id}
              accessibilityRole="button"
              accessibilityLabel={`${fa.share.figure} ${index + 1}`}
              accessibilityState={{ selected: figureIndex === index }}
              onPress={() => setFigureIndex(index)}
              style={[
                styles.figureOption,
                figureIndex === index && styles.optionSelected,
              ]}
            >
              <Image source={figure.source} style={styles.figureThumbnail} />
            </Pressable>
          ))}
        </View>
      )}

      {mode === "message" && (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carousel}
          >
            {fa.share.messages.map((preset) => (
              <Pressable
                key={preset}
                accessibilityRole="button"
                accessibilityState={{ selected: message === preset }}
                onPress={() => setMessage(preset)}
                style={[
                  styles.messageOption,
                  message === preset && styles.optionSelected,
                ]}
              >
                <Text style={styles.messageOptionText}>{preset}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <View style={styles.customMessage}>
            <Text style={Styles.label}>{fa.share.customMessage}</Text>
            <TextInput
              accessibilityLabel={fa.share.customMessage}
              multiline
              onChangeText={setMessage}
              placeholder={fa.share.messagePlaceholder}
              placeholderTextColor={Colors.muted}
              textAlign="right"
              value={message}
              style={[styles.messageInput, { fontFamily }]}
            />
          </View>
        </>
      )}

      {mode === "backgroundColor" && (
        <ColorOptions
          colors={BACKGROUND_COLORS}
          label={fa.share.background}
          selectedColor={backgroundColor}
          onSelect={setBackgroundColor}
        />
      )}

      {mode === "textColor" && (
        <ColorOptions
          colors={TEXT_COLORS}
          label={fa.share.textColor}
          selectedColor={textColor}
          onSelect={setTextColor}
        />
      )}

      <Button title={fa.share.shareButton} onPress={handleShare} />
    </Page>
  );
}

function ColorOptions({
  colors,
  label,
  selectedColor,
  onSelect,
}: {
  colors: readonly { color: string; label: string }[];
  label: string;
  selectedColor: string;
  onSelect: (color: string) => void;
}) {
  return (
    <View style={styles.colorOptions}>
      {colors.map((option) => (
        <Pressable
          key={option.color}
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${option.label}`}
          accessibilityState={{ selected: selectedColor === option.color }}
          onPress={() => onSelect(option.color)}
          style={[
            styles.colorOption,
            selectedColor === option.color && styles.colorOptionSelected,
          ]}
        >
          <View
            style={[
              styles.colorSwatch,
              { backgroundColor: option.color },
              option.color === "#FFFFFF" && styles.whiteSwatch,
            ]}
          />
          <Text style={styles.colorLabel}>{option.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  preview: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    overflow: "hidden",
  },
  previewMessage: {
    width: "100%",
    fontSize: 22,
    fontWeight: "bold",
    lineHeight: 34,
    textAlign: "center",
    marginBottom: 20,
  },
  previewFigure: {
    width: 205,
    height: 220,
    resizeMode: "contain",
  },
  carousel: {
    flexDirection: "row",
    gap: 12,
  },
  watermark: {
    position: "absolute",
    bottom: 14,
    left: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  watermarkText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  icon: {
    width: 28,
    height: 28,
  },
  modeButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  modeButton: {
    flexGrow: 1,
    flexBasis: "22%",
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  modeButtonSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.rose,
  },
  modeButtonText: {
    color: Colors.ink,
    fontSize: 13,
  },
  modeButtonTextSelected: {
    color: Colors.primaryDark,
    fontWeight: "bold",
  },
  figureOptions: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  figureOption: {
    flex: 1,
    height: 82,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  figureThumbnail: {
    width: 56,
    height: 68,
    resizeMode: "contain",
  },
  optionSelected: {
    borderColor: Colors.primary,
    borderWidth: 1,
  },
  messageOption: {
    height: 44,
    justifyContent: "center",
    borderWidth: 1,
    paddingHorizontal: 22,
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.white,
  },
  messageOptionText: {
    color: Colors.ink,
    textAlign: "center",
  },
  customMessage: {
    gap: 7,
    marginTop: 4,
  },
  messageInput: {
    minHeight: 70,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.white,
    color: Colors.ink,
    textAlignVertical: "top",
  },
  colorOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  colorOption: {
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minWidth: 62,
    minHeight: 70,
    padding: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  colorOptionSelected: {
    borderColor: Colors.primary,
    borderWidth: 1,
  },
  colorSwatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  whiteSwatch: {
    borderWidth: 1,
    borderColor: Colors.border,
  },
  colorLabel: {
    color: Colors.ink,
    fontSize: 11,
  },
});
