import { View, Text, TouchableOpacity } from "react-native";
import { SEASON_OPTIONS } from "@/constants/seasons";
import type { Season } from "@/types/wardrobe.types";

interface SeasonPickerProps {
  selected: Season[];
  onChange: (seasons: Season[]) => void;
}

export function SeasonPicker({ selected, onChange }: SeasonPickerProps) {
  const toggle = (seasonId: string) => {
    const typed = seasonId as Season;
    if (selected.includes(typed)) {
      onChange(selected.filter((s) => s !== typed));
    } else {
      onChange([...selected, typed]);
    }
  };

  return (
    <View>
      <Text className="text-sm font-medium text-gray-700 mb-2">Season</Text>
      <View className="flex-row flex-wrap gap-2">
        {SEASON_OPTIONS.map((season) => {
          const isSelected = selected.includes(season.id as Season);
          return (
            <TouchableOpacity
              key={season.id}
              onPress={() => toggle(season.id)}
              className={`flex-row items-center rounded-full px-3 py-2 gap-1 ${
                isSelected ? "bg-brand-500" : "bg-gray-100"
              }`}
            >
              <Text>{season.emoji}</Text>
              <Text
                className={`text-sm font-medium ${
                  isSelected ? "text-white" : "text-gray-700"
                }`}
              >
                {season.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
