import { View, Text } from "react-native";

interface BadgeProps {
  label: string;
  color?: "purple" | "blue" | "green" | "red" | "yellow" | "gray";
  size?: "sm" | "md";
}

const colorMap: Record<string, { bg: string; text: string }> = {
  purple: { bg: "bg-brand-100", text: "text-brand-700" },
  blue: { bg: "bg-blue-100", text: "text-blue-700" },
  green: { bg: "bg-green-100", text: "text-green-700" },
  red: { bg: "bg-red-100", text: "text-red-700" },
  yellow: { bg: "bg-yellow-100", text: "text-yellow-700" },
  gray: { bg: "bg-gray-100", text: "text-gray-700" },
};

export function Badge({ label, color = "gray", size = "sm" }: BadgeProps) {
  const { bg, text } = colorMap[color];
  return (
    <View className={`${bg} rounded-full ${size === "sm" ? "px-2 py-0.5" : "px-3 py-1"}`}>
      <Text className={`${text} ${size === "sm" ? "text-xs" : "text-sm"} font-medium`}>
        {label}
      </Text>
    </View>
  );
}
