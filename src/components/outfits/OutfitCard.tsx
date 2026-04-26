import { TouchableOpacity, View, Text } from "react-native";
import { Image } from "expo-image";
import type { Outfit } from "@/types/wardrobe.types";
import { capitalize } from "@/utils/formatters";

interface OutfitCardProps {
  outfit: Outfit;
  onPress: () => void;
  onLongPress?: () => void;
}

export function OutfitCard({ outfit, onPress, onLongPress }: OutfitCardProps) {
  const firstItemImage = outfit.items?.[0]?.image_url;

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.85}
      className="flex-1 m-1"
    >
      <View
        className="bg-gray-50 rounded-2xl overflow-hidden"
        style={{
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 3,
          elevation: 1,
        }}
      >
        {/* Preview image area - 2x2 grid of item images */}
        <View className="h-44 bg-gray-100">
          {outfit.items && outfit.items.length > 0 ? (
            <View className="flex-1 flex-row flex-wrap">
              {outfit.items.slice(0, 4).map((item, idx) => (
                <View
                  key={item.id}
                  className="bg-gray-200"
                  style={{ width: "50%", height: outfit.items!.length > 2 ? "50%" : "100%" }}
                >
                  {item.image_url ? (
                    <Image
                      source={{ uri: item.image_url }}
                      style={{ width: "100%", height: "100%" }}
                      contentFit="cover"
                    />
                  ) : (
                    <View className="flex-1 items-center justify-center">
                      <Text className="text-2xl">👕</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-4xl">✨</Text>
            </View>
          )}
        </View>

        {outfit.is_ai_generated && (
          <View className="absolute top-2 left-2 bg-brand-500 rounded-full px-2 py-0.5">
            <Text className="text-white text-xs font-medium">🤖 AI</Text>
          </View>
        )}

        <View className="p-3">
          <Text className="font-semibold text-gray-800 text-sm" numberOfLines={1}>
            {outfit.name}
          </Text>
          {outfit.occasion.length > 0 && (
            <Text className="text-xs text-gray-500 mt-0.5" numberOfLines={1}>
              {outfit.occasion.map(capitalize).join(" · ")}
            </Text>
          )}
          <Text className="text-xs text-gray-400 mt-1">
            {outfit.items?.length ?? 0} items · worn {outfit.wear_count}×
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
