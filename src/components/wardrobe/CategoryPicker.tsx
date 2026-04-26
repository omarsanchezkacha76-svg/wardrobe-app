import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { CLOTHING_CATEGORIES } from "@/constants/categories";
import type { ClothingCategory } from "@/types/wardrobe.types";

interface CategoryPickerProps {
  selected: ClothingCategory | null;
  onChange: (category: ClothingCategory) => void;
}

export function CategoryPicker({ selected, onChange }: CategoryPickerProps) {
  return (
    <View>
      <Text className="text-sm font-medium text-gray-700 mb-2">Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2">
          {CLOTHING_CATEGORIES.map((cat) => {
            const isSelected = selected === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => onChange(cat.id as ClothingCategory)}
                className={`flex-row items-center rounded-xl px-3 py-2 gap-1 ${
                  isSelected ? "bg-brand-500" : "bg-gray-100"
                }`}
              >
                <Text>{cat.emoji}</Text>
                <Text
                  className={`text-sm font-medium ${
                    isSelected ? "text-white" : "text-gray-700"
                  }`}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
