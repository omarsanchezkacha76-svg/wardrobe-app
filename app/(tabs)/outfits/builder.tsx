import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import Svg, { Path } from "react-native-svg";
import { useOutfitBuilderStore } from "@/stores/outfitBuilderStore";
import { useClothingItems } from "@/hooks/useWardrobe";
import { useCreateOutfit } from "@/hooks/useOutfits";
import { C, FONT } from "@/constants/design";
import type { ClothingItem, ClothingCategory } from "@/types/wardrobe.types";

type SlotKey = "top" | "bottom" | "shoes" | "outerwear" | "accessory";

const SLOT_LABELS: Record<SlotKey, string> = {
  outerwear: "EXTERIOR",
  top: "TOP",
  bottom: "PANTALÓN",
  shoes: "CALZADO",
  accessory: "ACCESORIO",
};

const SLOTS: SlotKey[] = ["outerwear", "top", "bottom", "shoes", "accessory"];

const CATEGORY_FILTERS: { label: string; category: ClothingCategory | null }[] = [
  { label: "TODO", category: null },
  { label: "TOPS", category: "tops" },
  { label: "PANTALONES", category: "bottoms" },
  { label: "CALZADO", category: "shoes" },
  { label: "EXTERIOR", category: "outerwear" },
  { label: "ACCESORIOS", category: "accessories" },
  { label: "VESTIDOS", category: "dresses" },
];

const OCCASIONS = ["Trabajo", "Casual", "Noche", "Deporte", "Evento", "Viaje"];

function ArrowLeftIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M15 5l-8 7 8 7" />
    </Svg>
  );
}

export default function OutfitBuilderScreen() {
  const router = useRouter();
  const {
    slots,
    outfitName,
    selectedOccasions,
    setSlot,
    clearSlot,
    setOutfitName,
    toggleOccasion,
    clearAll,
  } = useOutfitBuilderStore();

  const [activeSlot, setActiveSlot] = useState<SlotKey | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<ClothingCategory | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const createOutfit = useCreateOutfit();

  // Unfiltered — needed so canvas can resolve slot IDs regardless of active filter
  const { data: allItems = [] } = useClothingItems({});
  // Filtered — drives the item browser list only
  const { data: filteredItems = [] } = useClothingItems(
    categoryFilter ? { category: categoryFilter } : {}
  );

  const allItemsById = Object.fromEntries(allItems.map((i) => [i.id, i]));
  const slottedItems: Partial<Record<SlotKey, ClothingItem>> = {};
  for (const [slot, id] of Object.entries(slots)) {
    if (id && allItemsById[id]) {
      slottedItems[slot as SlotKey] = allItemsById[id];
    }
  }

  const handleItemSelect = (item: ClothingItem) => {
    if (!activeSlot) return;
    // Always assign to the tapped slot — ignore item category
    setSlot(activeSlot, item.id);
    setActiveSlot(null);
  };

  const handleSave = async () => {
    if (!outfitName.trim()) {
      Alert.alert("Nombre requerido", "Ponle un nombre a tu outfit");
      return;
    }
    const itemIds = Object.values(slots).filter(Boolean) as string[];
    if (itemIds.length === 0) {
      Alert.alert("Sin prendas", "Añade al menos una prenda");
      return;
    }
    setIsSaving(true);
    try {
      await createOutfit.mutateAsync({
        name: outfitName.trim(),
        occasion: selectedOccasions,
        itemIds,
      });
      clearAll();
      router.back();
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "No se pudo guardar el outfit");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top"]}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
          <ArrowLeftIcon />
        </TouchableOpacity>
        <Text style={s.headerTitle}>NUEVO OUTFIT</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Outfit name */}
        <View style={s.nameWrap}>
          <TextInput
            placeholder="Nombre del outfit…"
            placeholderTextColor={C.sub}
            value={outfitName}
            onChangeText={setOutfitName}
            style={s.nameInput}
          />
        </View>

        <View style={s.divider} />

        {/* Canvas */}
        <View style={s.canvasWrap}>
          <View style={s.canvasGrid}>
            {SLOTS.map((slot) => {
              const item = slottedItems[slot];
              const isActive = activeSlot === slot;
              return (
                <TouchableOpacity
                  key={slot}
                  onPress={() => setActiveSlot(isActive ? null : slot)}
                  activeOpacity={0.8}
                  style={s.slotBtn}
                >
                  <View style={[s.slotImage, isActive && s.slotImageActive]}>
                    {item?.image_url ? (
                      <Image
                        source={{ uri: item.thumbnail_url ?? item.image_url }}
                        style={{ width: "100%", height: "100%" }}
                        contentFit="cover"
                      />
                    ) : item ? (
                      <View style={s.slotFilled}>
                        <View style={s.slotFilledDot} />
                      </View>
                    ) : (
                      <View style={s.slotEmpty} />
                    )}
                  </View>
                  <Text style={[s.slotLabel, isActive && s.slotLabelActive]} numberOfLines={1}>
                    {item ? (item.brand ?? item.type) : SLOT_LABELS[slot]}
                  </Text>
                  {item ? (
                    <TouchableOpacity
                      onPress={() => clearSlot(slot)}
                      style={s.slotClear}
                      hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                    >
                      <Text style={s.slotClearLabel}>×</Text>
                    </TouchableOpacity>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={s.divider} />

        {/* Occasion */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>OCASIÓN</Text>
          <View style={s.occasionRow}>
            {OCCASIONS.map((o) => {
              const on = selectedOccasions.includes(o);
              return (
                <TouchableOpacity
                  key={o}
                  onPress={() => toggleOccasion(o)}
                  activeOpacity={0.75}
                  style={[s.occasionChip, on && s.occasionChipActive]}
                >
                  <Text style={[s.occasionLabel, on && s.occasionLabelActive]}>
                    {o.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={s.divider} />

        {/* Item browser — only visible when a slot is selected */}
        {activeSlot ? (
          <View style={s.browserWrap}>
            <Text style={s.browserLabel}>
              SELECCIONANDO: {SLOT_LABELS[activeSlot]}
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.filterRow}
            >
              {CATEGORY_FILTERS.map(({ label, category }) => (
                <TouchableOpacity
                  key={label}
                  onPress={() => setCategoryFilter(category)}
                  style={[
                    s.filterChip,
                    categoryFilter === category && s.filterChipActive,
                  ]}
                >
                  <Text style={[
                    s.filterLabel,
                    categoryFilter === category && s.filterLabelActive,
                  ]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Grid — View+map instead of FlatList inside ScrollView */}
            <View style={s.itemGrid}>
              {filteredItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => handleItemSelect(item)}
                  activeOpacity={0.85}
                  style={s.itemCell}
                >
                  <View style={s.itemImage}>
                    {item.image_url ? (
                      <Image
                        source={{ uri: item.thumbnail_url ?? item.image_url }}
                        style={{ width: "100%", height: "100%" }}
                        contentFit="cover"
                      />
                    ) : (
                      <View style={s.itemPlaceholder} />
                    )}
                  </View>
                  <Text style={s.itemName} numberOfLines={1}>
                    {item.brand ?? item.type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <View style={s.browserHint}>
            <Text style={s.browserHintText}>
              Toca un espacio del outfit para añadir una prenda
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={s.footer}>
        <TouchableOpacity
          onPress={handleSave}
          disabled={isSaving}
          style={[s.saveBtn, isSaving && { opacity: 0.5 }]}
          activeOpacity={0.75}
        >
          <Text style={s.saveBtnLabel}>
            {isSaving ? "GUARDANDO…" : "GUARDAR OUTFIT"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },
  headerTitle: {
    fontFamily: FONT.sans,
    fontSize: 10,
    letterSpacing: 2.2,
    color: C.sub,
  },
  nameWrap: {
    paddingHorizontal: 22,
    paddingVertical: 20,
  },
  nameInput: {
    fontFamily: FONT.serif,
    fontSize: 26,
    fontStyle: "italic",
    color: C.ink,
    letterSpacing: -0.2,
    padding: 0,
  },
  divider: { height: 1, backgroundColor: C.line },
  section: { paddingHorizontal: 22, paddingVertical: 22 },
  sectionLabel: {
    fontFamily: FONT.sans,
    fontSize: 9.5,
    letterSpacing: 1.8,
    color: C.sub,
    marginBottom: 14,
  },
  canvasWrap: {
    paddingHorizontal: 22,
    paddingVertical: 22,
  },
  canvasGrid: {
    flexDirection: "row",
    gap: 10,
  },
  slotBtn: {
    flex: 1,
    alignItems: "center",
    position: "relative",
  },
  slotImage: {
    width: "100%",
    aspectRatio: 3 / 4,
    backgroundColor: C.bg2,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.line,
  },
  slotImageActive: {
    borderColor: C.ink,
  },
  slotEmpty: {
    flex: 1,
    backgroundColor: C.bg2,
  },
  slotFilled: {
    flex: 1,
    backgroundColor: "#EEEBE6",
    alignItems: "center",
    justifyContent: "center",
  },
  slotFilledDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.sub,
  },
  slotLabel: {
    marginTop: 6,
    fontFamily: FONT.sans,
    fontSize: 8.5,
    letterSpacing: 1.2,
    color: C.sub,
    textAlign: "center",
  },
  slotLabelActive: {
    color: C.ink,
  },
  slotClear: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "rgba(255,255,255,0.9)",
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  slotClearLabel: {
    fontSize: 14,
    color: C.ink,
    lineHeight: 18,
  },
  occasionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  occasionChip: {
    borderWidth: 1,
    borderColor: C.line,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  occasionChipActive: {
    borderColor: C.ink,
    backgroundColor: C.ink,
  },
  occasionLabel: {
    fontFamily: FONT.sans,
    fontSize: 9.5,
    letterSpacing: 1.6,
    color: C.sub,
  },
  occasionLabelActive: { color: "#fff" },
  browserWrap: {
    paddingTop: 22,
  },
  browserLabel: {
    fontFamily: FONT.sans,
    fontSize: 9.5,
    letterSpacing: 1.8,
    color: C.sub,
    paddingHorizontal: 22,
    marginBottom: 14,
  },
  filterRow: {
    paddingHorizontal: 22,
    gap: 20,
    paddingBottom: 18,
  },
  filterChip: {
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "transparent",
  },
  filterChipActive: {
    borderBottomColor: C.ink,
  },
  filterLabel: {
    fontFamily: FONT.sans,
    fontSize: 9.5,
    letterSpacing: 1.6,
    color: C.sub,
  },
  filterLabelActive: { color: C.ink },
  itemGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 14,
  },
  itemCell: {
    width: "33.33%",
    paddingHorizontal: 5,
    marginBottom: 20,
  },
  itemImage: {
    aspectRatio: 3 / 4,
    backgroundColor: "#EEEBE6",
    overflow: "hidden",
  },
  itemPlaceholder: {
    flex: 1,
    backgroundColor: "#EEEBE6",
  },
  itemName: {
    marginTop: 6,
    fontFamily: FONT.sans,
    fontSize: 10,
    color: C.ink,
  },
  browserHint: {
    paddingHorizontal: 22,
    paddingVertical: 40,
    alignItems: "center",
  },
  browserHintText: {
    fontFamily: FONT.sans,
    fontSize: 13,
    color: C.sub,
    textAlign: "center",
    lineHeight: 20,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 22,
    paddingBottom: 36,
    paddingTop: 16,
    backgroundColor: C.bg,
    borderTopWidth: 1,
    borderTopColor: C.line,
  },
  saveBtn: {
    backgroundColor: C.ink,
    paddingVertical: 16,
    alignItems: "center",
  },
  saveBtnLabel: {
    fontFamily: FONT.sans,
    fontSize: 11,
    letterSpacing: 2.2,
    color: "#fff",
    fontWeight: "500",
  },
});
