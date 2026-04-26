import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { SIZE_OPTIONS } from "@/constants/stylePreferences";
import type { Sizes } from "@/types/profile.types";

type SizeCategory = keyof typeof SIZE_OPTIONS;

interface SizeInputsProps {
  sizes: Sizes;
  onChange: (sizes: Sizes) => void;
}

export function SizeInputs({ sizes, onChange }: SizeInputsProps) {
  const updateSize = (category: SizeCategory | "dress", value: string) => {
    const newSizes = { ...sizes };
    if (category === "dress") {
      newSizes.dress = sizes.dress === value ? null : value;
    } else {
      (newSizes as any)[category] =
        (newSizes as any)[category] === value ? null : value;
    }
    onChange(newSizes);
  };

  const renderSizeRow = (
    label: string,
    category: keyof Sizes,
    options: string[]
  ) => (
    <View key={category} className="mb-4">
      <Text className="text-sm font-medium text-gray-700 mb-2">{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2">
          {options.map((size) => {
            const isSelected = sizes[category] === size;
            return (
              <TouchableOpacity
                key={size}
                onPress={() => updateSize(category as any, size)}
                className={`rounded-lg px-3 py-2 min-w-[44px] items-center ${
                  isSelected ? "bg-brand-500" : "bg-gray-100"
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    isSelected ? "text-white" : "text-gray-700"
                  }`}
                >
                  {size}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );

  return (
    <View>
      <Text className="text-sm font-medium text-gray-700 mb-3">My Sizes</Text>
      {renderSizeRow("Top / T-Shirt", "top", SIZE_OPTIONS.top)}
      {renderSizeRow("Bottom / Pants", "bottom", SIZE_OPTIONS.bottom)}
      {renderSizeRow("Shoes", "shoes", SIZE_OPTIONS.shoes)}
      {renderSizeRow("Dress", "dress", SIZE_OPTIONS.dress)}
      {renderSizeRow("Outerwear / Jacket", "outerwear", SIZE_OPTIONS.outerwear)}
    </View>
  );
}
