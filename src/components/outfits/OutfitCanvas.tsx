import { View, Text, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import type { ClothingItem } from "@/types/wardrobe.types";

type SlotKey = "top" | "bottom" | "shoes" | "outerwear" | "accessory";

const SLOTS: { key: SlotKey; label: string; emoji: string }[] = [
  { key: "outerwear", label: "Outerwear", emoji: "🧥" },
  { key: "top", label: "Top", emoji: "👕" },
  { key: "bottom", label: "Bottom", emoji: "👖" },
  { key: "shoes", label: "Shoes", emoji: "👟" },
  { key: "accessory", label: "Accessory", emoji: "👜" },
];

interface OutfitCanvasProps {
  slottedItems: Partial<Record<SlotKey, ClothingItem>>;
  onSlotPress: (slot: SlotKey) => void;
}

export function OutfitCanvas({ slottedItems, onSlotPress }: OutfitCanvasProps) {
  return (
    <View className="bg-gray-50 rounded-2xl p-3 mx-4">
      <Text className="text-sm font-medium text-gray-500 mb-3 text-center">
        Tap a slot to select an item
      </Text>
      <View className="flex-row flex-wrap gap-2 justify-center">
        {SLOTS.map(({ key, label, emoji }) => {
          const item = slottedItems[key];
          return (
            <TouchableOpacity
              key={key}
              onPress={() => onSlotPress(key)}
              className="items-center"
              style={{ width: "30%" }}
            >
              <View
                className={`w-full aspect-square rounded-xl border-2 overflow-hidden items-center justify-center ${
                  item
                    ? "border-brand-400 bg-white"
                    : "border-dashed border-gray-300 bg-white"
                }`}
              >
                {item?.image_url ? (
                  <Image
                    source={{ uri: item.image_url }}
                    style={{ width: "100%", height: "100%" }}
                    contentFit="cover"
                  />
                ) : (
                  <View className="items-center">
                    <Text className="text-2xl">{emoji}</Text>
                    <Text className="text-xs text-gray-400 mt-1">{label}</Text>
                  </View>
                )}
              </View>
              {item && (
                <Text className="text-xs text-gray-600 mt-1 text-center" numberOfLines={1}>
                  {item.brand ?? item.type}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
