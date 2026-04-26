import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { COLOR_OPTIONS } from "@/constants/colors";

interface ColorPickerProps {
  selected: string[];
  onChange: (colors: string[]) => void;
}

export function ColorPicker({ selected, onChange }: ColorPickerProps) {
  const toggle = (colorId: string) => {
    if (selected.includes(colorId)) {
      onChange(selected.filter((c) => c !== colorId));
    } else {
      onChange([...selected, colorId]);
    }
  };

  return (
    <View>
      <Text className="text-sm font-medium text-gray-700 mb-2">Colors</Text>
      <View className="flex-row flex-wrap gap-2">
        {COLOR_OPTIONS.map((color) => {
          const isSelected = selected.includes(color.id);
          return (
            <TouchableOpacity
              key={color.id}
              onPress={() => toggle(color.id)}
              className="items-center"
              style={{ width: 52 }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: color.hex,
                  borderWidth: isSelected ? 3 : 1.5,
                  borderColor: isSelected ? "#d946ef" : "#e5e7eb",
                }}
              />
              <Text className="text-xs text-gray-600 mt-1 text-center" numberOfLines={1}>
                {color.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
