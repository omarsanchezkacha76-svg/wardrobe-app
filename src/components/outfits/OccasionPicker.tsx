import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { OCCASION_OPTIONS } from "@/constants/occasions";

interface OccasionPickerProps {
  selected: string[];
  onChange: (occasions: string[]) => void;
}

export function OccasionPicker({ selected, onChange }: OccasionPickerProps) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter((o) => o !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <View>
      <Text className="text-sm font-medium text-gray-700 mb-2">Occasion</Text>
      <View className="flex-row flex-wrap gap-2">
        {OCCASION_OPTIONS.map((occ) => {
          const isSelected = selected.includes(occ.id);
          return (
            <TouchableOpacity
              key={occ.id}
              onPress={() => toggle(occ.id)}
              className={`flex-row items-center rounded-full px-3 py-2 gap-1 ${
                isSelected ? "bg-brand-500" : "bg-gray-100"
              }`}
            >
              <Text>{occ.emoji}</Text>
              <Text
                className={`text-sm font-medium ${
                  isSelected ? "text-white" : "text-gray-700"
                }`}
              >
                {occ.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
