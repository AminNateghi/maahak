import { Switch, View } from "react-native";
import { Text } from "./text";
import { Colors, Styles } from "./theme";

export function SwitchRow({
  label,
  value,
  onValueChange,
  disabled = false,
}: {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <Text style={[Styles.label, { flex: 1 }]}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: Colors.border, true: Colors.primary + 80 }}
        thumbColor={value ? Colors.primary : Colors.muted}
        ios_backgroundColor={Colors.border}
      />
    </View>
  );
}
