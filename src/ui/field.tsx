import { TextInput, type TextInputProps, View } from "react-native";
import { useFontFamily } from "./font-context";
import { Text } from "./text";
import { Colors, Styles } from "./theme";

export function Field({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const { fontFamily } = useFontFamily();

  return (
    <View style={{ gap: 7 }}>
      <Text style={Styles.label}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor={Colors.muted}
        style={[
          Styles.input,
          { fontFamily },
          props.multiline && { minHeight: 100, paddingTop: 12 },
          error && Styles.borderError,
        ]}
      />
      {error ? <Text style={{ color: Colors.danger }}>{error}</Text> : null}
    </View>
  );
}
