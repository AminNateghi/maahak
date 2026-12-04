import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ActivityIndicator, View } from "react-native";
import { getProfile, updateProfileFontFamily } from "@/db/repository";
import fa from "@/i18n/fa.json";
import {
  DEFAULT_FONT_FAMILY,
  FONT_FAMILIES,
  type FontFamily,
} from "@/lib/fonts";
import { Colors } from "./theme";
import { Toast } from "./toast";

type FontContextValue = {
  fontFamily: FontFamily;
  setFontFamily: (fontFamily: FontFamily) => Promise<void>;
};

const FontContext = createContext<FontContextValue | null>(null);

function isFontFamily(value: string | null | undefined): value is FontFamily {
  return FONT_FAMILIES.some((fontFamily) => fontFamily === value);
}

export function FontProvider({ children }: PropsWithChildren) {
  const [fontFamily, setFontFamilyState] =
    useState<FontFamily>(DEFAULT_FONT_FAMILY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    getProfile()
      .then((profile) => {
        if (active && isFontFamily(profile?.fontFamily)) {
          setFontFamilyState(profile.fontFamily);
        }
      })
      .catch((error: unknown) => {
        console.error("Could not load the saved font preference", error);
        Toast({ type: "error", text: fa.settings.fontLoadError });
      })
      .finally(() => {
        if (active) {
          setReady(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const setFontFamily = useCallback(async (nextFont: FontFamily) => {
    await updateProfileFontFamily(nextFont);
    setFontFamilyState(nextFont);
  }, []);

  const value = useMemo(
    () => ({ fontFamily, setFontFamily }),
    [fontFamily, setFontFamily],
  );

  if (!ready) {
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

  return <FontContext.Provider value={value}>{children}</FontContext.Provider>;
}

export function useFontFamily() {
  const context = useContext(FontContext);
  if (!context) {
    throw new Error("useFontFamily must be used within a FontProvider");
  }
  return context;
}
