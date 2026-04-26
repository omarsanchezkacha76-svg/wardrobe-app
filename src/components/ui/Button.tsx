import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  type TouchableOpacityProps,
  StyleSheet,
  View,
} from "react-native";
import { C, FONT } from "@/constants/design";

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export function Button({
  title,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const containerStyle = [
    s.base,
    s[`size_${size}`],
    s[`variant_${variant}`],
    (disabled || isLoading) && s.disabled,
    style,
  ];

  const textStyle = [
    s.label,
    s[`labelSize_${size}`],
    s[`labelVariant_${variant}`],
  ];

  return (
    <TouchableOpacity
      style={containerStyle}
      disabled={disabled || isLoading}
      activeOpacity={0.75}
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator
          color={variant === "primary" || variant === "danger" ? "#fff" : C.ink}
          size="small"
          style={{ marginRight: 8 }}
        />
      ) : null}
      <Text style={textStyle}>{title}</Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    // no borderRadius — straight corners
  },
  disabled: { opacity: 0.45 },

  // sizes
  size_sm: { paddingVertical: 10, paddingHorizontal: 18 },
  size_md: { paddingVertical: 16, paddingHorizontal: 24 },
  size_lg: { paddingVertical: 20, paddingHorizontal: 32 },

  // variants
  variant_primary:   { backgroundColor: C.ink },
  variant_secondary: { backgroundColor: C.bg2 },
  variant_outline:   { backgroundColor: "transparent", borderWidth: 1, borderColor: C.ink },
  variant_ghost:     { backgroundColor: "transparent" },
  variant_danger:    { backgroundColor: "#000" },

  // label base
  label: {
    fontFamily: FONT.sans,
    letterSpacing: 1.8,
    textTransform: "uppercase",
  },

  // label sizes
  labelSize_sm: { fontSize: 10 },
  labelSize_md: { fontSize: 11 },
  labelSize_lg: { fontSize: 12 },

  // label colors
  labelVariant_primary:   { color: "#fff" },
  labelVariant_secondary: { color: C.ink },
  labelVariant_outline:   { color: C.ink },
  labelVariant_ghost:     { color: C.ink },
  labelVariant_danger:    { color: "#fff" },
} as any);
