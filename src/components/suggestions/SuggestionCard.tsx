import { View, Text, TouchableOpacity, Linking } from "react-native";
import { Image } from "expo-image";
import * as WebBrowser from "expo-web-browser";
import { useClothingItems } from "@/hooks/useWardrobe";
import type { OutfitSuggestion } from "@/types/ai.types";
import { Card } from "@/components/ui/Card";
import { capitalize } from "@/utils/formatters";

interface SuggestionCardProps {
  suggestion: OutfitSuggestion;
  onSave: () => void;
}

export function SuggestionCard({ suggestion, onSave }: SuggestionCardProps) {
  const { data: allItems = [] } = useClothingItems();
  const itemsInSuggestion = suggestion.items
    .map((s) => allItems.find((i) => i.id === s.clothing_item_id))
    .filter(Boolean);

  const openLink = async (url: string) => {
    await WebBrowser.openBrowserAsync(url);
  };

  return (
    <Card className="mb-4">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-lg font-bold text-gray-900 flex-1">
          {suggestion.outfit_name}
        </Text>
        <View className="bg-brand-100 rounded-full px-2 py-0.5 ml-2">
          <Text className="text-brand-600 text-xs font-medium">
            {capitalize(suggestion.occasion)}
          </Text>
        </View>
      </View>

      {/* Items from wardrobe */}
      {itemsInSuggestion.length > 0 && (
        <View className="mb-3">
          <Text className="text-sm font-medium text-gray-500 mb-2">
            From your wardrobe
          </Text>
          <View className="flex-row gap-2">
            {itemsInSuggestion.map((item, idx) => (
              <View key={item!.id} className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden">
                {item!.image_url ? (
                  <Image
                    source={{ uri: item!.image_url }}
                    style={{ width: "100%", height: "100%" }}
                    contentFit="cover"
                  />
                ) : (
                  <View className="flex-1 items-center justify-center">
                    <Text className="text-xl">👕</Text>
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* Reasons */}
          {suggestion.items.slice(0, 2).map((si) => {
            const item = allItems.find((i) => i.id === si.clothing_item_id);
            if (!item) return null;
            return (
              <Text key={si.clothing_item_id} className="text-xs text-gray-500 mt-1">
                • {item.brand ?? capitalize(item.type)}: {si.reason}
              </Text>
            );
          })}
        </View>
      )}

      {/* Style notes */}
      <View className="bg-brand-50 rounded-xl p-3 mb-3">
        <Text className="text-sm text-brand-700">✨ {suggestion.style_notes}</Text>
      </View>

      {/* Missing items / affiliate links */}
      {suggestion.missing_items.length > 0 && (
        <View>
          <Text className="text-sm font-medium text-gray-500 mb-2">
            Complete the look
          </Text>
          {suggestion.missing_items.map((missing, idx) => (
            <View key={idx} className="mb-2">
              <Text className="text-sm font-medium text-gray-700 mb-1">
                {missing.type} — {missing.color_suggestion}
              </Text>
              {missing.affiliate_links?.map((link, li) => (
                <TouchableOpacity
                  key={li}
                  onPress={() => openLink(link.url)}
                  className="flex-row items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 mb-1 bg-gray-50"
                >
                  <Text className="text-base">🛍️</Text>
                  <Text className="flex-1 text-sm text-gray-700">{link.title}</Text>
                  <Text className="text-xs text-brand-500">Shop →</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
          <Text className="text-xs text-gray-400 mt-1">
            * May earn a commission on qualifying purchases
          </Text>
        </View>
      )}

      {/* Save button */}
      <TouchableOpacity
        onPress={onSave}
        className="mt-4 border border-brand-400 rounded-xl py-3 items-center"
      >
        <Text className="text-brand-600 font-semibold text-sm">
          Save This Outfit
        </Text>
      </TouchableOpacity>
    </Card>
  );
}
