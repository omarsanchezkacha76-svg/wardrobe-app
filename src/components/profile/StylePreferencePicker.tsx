import { View, Text, TouchableOpacity } from "react-native";
import { STYLE_PREFERENCE_OPTIONS } from "@/constants/stylePreferences";

interface StylePreferencePickerProps {
  selected: string[];
  onChange: (styles: string[]) => void;
}

export function StylePreferencePicker({
  selected,
  onChange,
}: StylePreferencePickerProps) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <View>
      <Text className="text-sm font-medium text-gray-700 mb-2">
        Style Preferences
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {STYLE_PREFERENCE_OPTIONS.map((style) => {
          const isSelected = selected.includes(style.id);
          return (
            <TouchableOpacity
              key={style.id}
              onPress={() => toggle(style.id)}
              className={`rounded-xl px-3 py-2 ${
                isSelected ? "bg-brand-500" : "bg-gray-100"
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  isSelected ? "text-white" : "text-gray-700"
                }`}
              >
                {style.emoji} {style.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
