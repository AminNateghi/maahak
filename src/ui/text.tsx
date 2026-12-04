import { Text as RNText, type TextProps } from "react-native";
import { useFontFamily } from "./font-context";

export function Text({ style, ...props }: TextProps) {
  const { fontFamily } = useFontFamily();
  return <RNText style={[{ fontFamily }, style]} {...props} />;
}
