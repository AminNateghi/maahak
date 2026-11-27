import * as Sharing from "expo-sharing";
import { useRef, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { captureRef } from "react-native-view-shot";
import fa from "@/i18n/fa.json";
import { Button, Page, Text, Toast } from "@/ui";
import {
  type SegmentedButtonOption,
  SegmentedButtons,
} from "@/ui/segmented-button";

const figure1 = require("./../../../assets/images/figures/figure-1.png");
const figure2 = require("./../../../assets/images/figures/figure-2.png");
const figure3 = require("./../../../assets/images/figures/figure-3.png");
const figure4 = require("./../../../assets/images/figures/figure-4.png");

type ModeType = "figure" | "message" | "backgroundColor" | "textColor";
type FigureType = "mad" | "happy" | "upset" | "bored";

const buttonsModeValues: SegmentedButtonOption[] = [
  { label: "figure", value: "figure" },
  { label: "message", value: "message" },
  { label: "share", value: "share" },
];
const buttonsFigureValues: SegmentedButtonOption[] = [
  { label: "figure1", value: "mad" },
  { label: "figure2", value: "upset" },
  { label: "figure3", value: "bored" },
  { label: "figure4", value: "happy" },
];

const buttonsMessageValues: SegmentedButtonOption[] = [
  { label: "msg1", value: "عزیزم این پیام اول منه" },
  { label: "msg2", value: "برام شکولات بخیر زود تند سریع" },
  { label: "msg3", value: "هوامو داشته باش خسته ام" },
  { label: "msg4", value: "بهم زنگ بزن الان" },
];

export default function ReceiptScreen() {
  const pictureRef = useRef(null);
  const [mode, setMode] = useState<ModeType>("figure");
  const [figure, setFigure] = useState<FigureType>("happy");
  const [message, setMessage] = useState<string>("پریود شدم، هوامو داشته باش");

  const getFigure = () => {
    if (figure === "bored") return figure1;
    if (figure === "happy") return figure2;
    if (figure === "mad") return figure3;
    if (figure === "upset") return figure4;
  };

  const handleShareReceipt = async () => {
    try {
      // 1. Check if sharing is supported on the device
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Toast({ text: "Sharing is not available on this device" });
        return;
      }

      // 2. Capture the receipt View as a temporary PNG file
      const uri = await captureRef(pictureRef, {
        format: "png",
        quality: 1,
        result: "tmpfile",
      });

      // 3. Open the native share sheet with the image URI
      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: "Share your receipt",
        UTI: "public.png", // Helps iOS recognize the file type
      });
    } catch (error) {
      console.error("Failed to capture or share receipt:", error);
    }
  };

  return (
    <Page>
      {/* Everything inside this View will be captured in the image */}
      <View ref={pictureRef} collapsable={false} style={styles.receiptCard}>
        <Text style={styles.title}>{message}</Text>

        <Image
          width={200}
          height={200}
          source={getFigure()}
          style={styles.image}
        />

        <View style={styles.watermark}>
          <Text>{fa.appName}</Text>
          <Image
            width={30}
            height={30}
            source={require("./../../../assets/images/maahak-icon-transparency.png")}
            style={styles.icon}
          />
        </View>
      </View>

      {/* <Button title="Share Receipt" onPress={handleShareReceipt} /> */}

      <View>
        {mode === "figure" && (
          <SegmentedButtons
            value={figure}
            buttons={buttonsFigureValues}
            onValueChange={(value) => setFigure(value as FigureType)}
          />
        )}

        {mode === "message" && (
          <SegmentedButtons
            value={message}
            buttons={buttonsMessageValues}
            onValueChange={(value) => setMessage(value)}
          />
        )}

        {mode === "share" && (
          <Button title="Share" onPress={handleShareReceipt} />
        )}

        <SegmentedButtons
          value={mode}
          buttons={buttonsModeValues}
          onValueChange={(value) => setMode(value as ModeType)}
        />
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  receiptCard: {
    backgroundColor: "#7c1e1e",
    padding: 24,
    borderRadius: 12,
    flex: 1,
    height: "auto",
    flexGrow: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "start",
    position: "absolute",
    width: 150,
    left: 20,
    bottom: 150,
    zIndex: 9,
  },

  watermark: {
    flexDirection: "row",
    position: "absolute",
    alignItems: "center",
    left: 10,
    top: 10,
  },

  image: { width: 200, height: 300 },
  icon: { width: 30, height: 30 },
});
