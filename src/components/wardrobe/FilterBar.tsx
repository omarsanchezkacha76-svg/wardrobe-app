import { ScrollView, TouchableOpacity, Text, StyleSheet } from "react-native";
import { CLOTHING_CATEGORIES } from "@/constants/categories";
import { useWardrobeStore } from "@/stores/wardrobeStore";
import { C, FONT } from "@/constants/design";
import type { ClothingCategory } from "@/types/wardrobe.types";

export function FilterBar() {
  const { activeFilters, setFilters } = useWardrobeStore();

  const handleCategoryPress = (categoryId: ClothingCategory) => {
    if (activeFilters.category === categoryId) {
      setFilters({ category: null });
    } else {
      setFilters({ category: categoryId });
    }
  };

  const allActive = !activeFilters.category;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.container}
      style={s.scroll}
    >
      {/* "Todo" chip */}
      <TouchableOpacity
        onPress={() => setFilters({ category: null })}
        style={[s.chip, allActive && s.chipActive]}
      >
        <Text style={[s.chipLabel, allActive && s.chipLabelActive]}>
          TODO
        </Text>
      </TouchableOpacity>

      {CLOTHING_CATEGORIES.map((cat) => {
        const isActive = activeFilters.category === cat.id;
        return (
          <TouchableOpacity
            key={cat.id}
            onPress={() => handleCategoryPress(cat.id as ClothingCategory)}
            style={[s.chip, isActive && s.chipActive]}
          >
            {/* No emoji — category label only */}
            <Text style={[s.chipLabel, isActive && s.chipLabelActive]}>
              {cat.label.toUpperCase()}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: {
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },
  container: {
    paddingHorizontal: 22,
    paddingBottom: 0,
    gap: 22,
    alignItems: "flex-end",
  },
  chip: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "transparent",
  },
  chipActive: {
    borderBottomColor: C.ink,
  },
  chipLabel: {
    fontFamily: FONT.sans,
    fontSize: 10,
    letterSpacing: 1.8,
    color: C.sub,
  },
  chipLabelActive: {
    color: C.ink,
  },
});
