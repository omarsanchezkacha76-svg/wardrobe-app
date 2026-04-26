import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image } from "expo-image";
import Svg, { Path } from "react-native-svg";
import { useOutfit, useDeleteOutfit, useIncrementWearCount } from "@/hooks/useOutfits";
import { useOutfitBuilderStore, categoryToSlot } from "@/stores/outfitBuilderStore";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { C, FONT } from "@/constants/design";
import { format } from "date-fns";
import { es } from "date-fns/locale";

function ArrowLeftIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M15 5l-8 7 8 7" />
    </Svg>
  );
}

function EditIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <Path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </Svg>
  );
}

function ChevronRight() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={C.sub} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M9 5l7 7-7 7" />
    </Svg>
  );
}

export default function OutfitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: outfit, isLoading } = useOutfit(id);
  const deleteOutfit = useDeleteOutfit();
  const incrementWear = useIncrementWearCount();
  const { loadSlots, setOutfitName, setEditingOutfit } = useOutfitBuilderStore();

  if (isLoading) return <LoadingSpinner fullScreen />;
  if (!outfit) return null;

  const handleWear = () => {
    incrementWear.mutate({ id: outfit.id, type: "outfit" });
  };

  const handleEdit = () => {
    const slotMap: Record<string, string | null> = {
      top: null, bottom: null, shoes: null, outerwear: null, accessory: null,
    };
    outfit.items?.forEach((item) => {
      const slot = categoryToSlot(item.category);
      if (slot) slotMap[slot] = item.id;
    });
    loadSlots(slotMap as any);
    setOutfitName(outfit.name);
    setEditingOutfit(outfit.id);
    router.push("/(tabs)/outfits/builder");
  };

  const handleDelete = () => {
    Alert.alert("Eliminar outfit", "Esta acción no se puede deshacer.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          await deleteOutfit.mutateAsync(outfit.id);
          router.back();
        },
      },
    ]);
  };

  const items = outfit.items ?? [];
  const createdStr = outfit.created_at
    ? format(new Date(outfit.created_at), "d MMM yyyy", { locale: es })
    : "";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top"]}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
          <ArrowLeftIcon />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleEdit} style={{ padding: 6 }}>
          <EditIcon />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
        {/* Preview strip — 16:9 triptych */}
        <View style={s.stripWrap}>
          {items.length > 0 ? (
            items.slice(0, 3).map((item, j) => (
              <View
                key={item.id ?? j}
                style={[
                  s.stripPanel,
                  j > 0 && s.stripPanelBorder,
                ]}
              >
                {item.image_url ? (
                  <Image
                    source={{ uri: item.thumbnail_url ?? item.image_url }}
                    style={{ width: "100%", height: "100%" }}
                    contentFit="cover"
                  />
                ) : (
                  <View style={s.stripPanelEmpty} />
                )}
              </View>
            ))
          ) : (
            [0, 1, 2].map((j) => (
              <View
                key={j}
                style={[
                  s.stripPanel,
                  j > 0 && s.stripPanelBorder,
                  { backgroundColor: j === 0 ? "#EFECE7" : j === 1 ? "#E8E5DE" : "#E7E4DD" },
                ]}
              />
            ))
          )}
        </View>

        <View style={s.detail}>
          {/* Meta */}
          <View style={s.nameLine}>
            <Text style={s.name}>{outfit.name}</Text>
            {outfit.is_ai_generated ? (
              <View style={s.aiTag}>
                <Text style={s.aiTagLabel}>IA</Text>
              </View>
            ) : null}
          </View>

          {outfit.occasion.length > 0 ? (
            <Text style={s.occasion}>{outfit.occasion.join(" · ").toUpperCase()}</Text>
          ) : null}

          {createdStr ? (
            <Text style={s.created}>{createdStr}</Text>
          ) : null}

          <View style={s.divider} />

          {/* Stats */}
          <View style={s.statsRow}>
            <View style={s.statItem}>
              <Text style={s.statNum}>{outfit.wear_count}</Text>
              <Text style={s.statLabel}>VECES USADO</Text>
            </View>
            {outfit.last_worn_at ? (
              <View style={s.statItem}>
                <Text style={s.statDate}>
                  {format(new Date(outfit.last_worn_at), "d MMM yyyy", { locale: es })}
                </Text>
                <Text style={s.statLabel}>ÚLTIMO USO</Text>
              </View>
            ) : null}
          </View>

          <View style={s.divider} />

          {/* Items list */}
          {items.length > 0 ? (
            <View style={s.itemsSection}>
              <Text style={s.sectionLabel}>PRENDAS · {items.length}</Text>
              {items.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => router.push(`/(tabs)/wardrobe/${item.id}`)}
                  activeOpacity={0.75}
                  style={s.itemRow}
                >
                  <View style={s.itemThumb}>
                    {item.image_url ? (
                      <Image
                        source={{ uri: item.thumbnail_url ?? item.image_url }}
                        style={{ width: "100%", height: "100%" }}
                        contentFit="cover"
                      />
                    ) : (
                      <View style={{ flex: 1, backgroundColor: "#EEEBE6" }} />
                    )}
                  </View>
                  <View style={s.itemMeta}>
                    <Text style={s.itemName} numberOfLines={1}>
                      {item.brand ?? item.type}
                    </Text>
                    <Text style={s.itemCategory}>{item.category}</Text>
                  </View>
                  <ChevronRight />
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          <View style={s.divider} />

          {/* Actions */}
          <View style={s.actions}>
            <TouchableOpacity onPress={handleWear} style={s.btnPrimary} activeOpacity={0.75}>
              <Text style={s.btnPrimaryLabel}>MARCAR COMO USADO HOY</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleDelete} style={s.btnGhost} activeOpacity={0.75}>
              <Text style={s.btnGhostLabel}>Eliminar outfit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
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
  stripWrap: {
    width: "100%",
    aspectRatio: 16 / 9,
    flexDirection: "row",
    backgroundColor: C.bg2,
    overflow: "hidden",
  },
  stripPanel: {
    flex: 1,
    backgroundColor: "#EEEBE6",
    overflow: "hidden",
  },
  stripPanelBorder: {
    borderLeftWidth: 1,
    borderLeftColor: C.line,
  },
  stripPanelEmpty: {
    flex: 1,
    backgroundColor: "#EEEBE6",
  },
  detail: {
    paddingHorizontal: 22,
    paddingTop: 22,
  },
  nameLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },
  name: {
    fontFamily: FONT.serif,
    fontStyle: "italic",
    fontSize: 28,
    color: C.ink,
    letterSpacing: -0.2,
    lineHeight: 32,
    flex: 1,
  },
  aiTag: {
    borderWidth: 1,
    borderColor: C.line,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  aiTagLabel: {
    fontFamily: FONT.sans,
    fontSize: 9,
    letterSpacing: 1.4,
    color: C.sub,
  },
  occasion: {
    fontFamily: FONT.sans,
    fontSize: 10,
    letterSpacing: 1.8,
    color: C.sub,
    marginBottom: 4,
  },
  created: {
    fontFamily: FONT.sans,
    fontSize: 11,
    color: C.sub,
  },
  divider: { height: 1, backgroundColor: C.line, marginVertical: 20 },
  statsRow: {
    flexDirection: "row",
    gap: 32,
  },
  statItem: {
    gap: 4,
  },
  statNum: {
    fontFamily: FONT.serif,
    fontStyle: "italic",
    fontSize: 28,
    color: C.ink,
    letterSpacing: -0.3,
  },
  statDate: {
    fontFamily: FONT.sans,
    fontSize: 14,
    color: C.ink,
  },
  statLabel: {
    fontFamily: FONT.sans,
    fontSize: 9,
    letterSpacing: 1.8,
    color: C.sub,
  },
  itemsSection: {
    gap: 0,
  },
  sectionLabel: {
    fontFamily: FONT.sans,
    fontSize: 9.5,
    letterSpacing: 1.8,
    color: C.sub,
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: C.line,
  },
  itemThumb: {
    width: 44,
    height: 44,
    backgroundColor: "#EEEBE6",
    overflow: "hidden",
  },
  itemMeta: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontFamily: FONT.sans,
    fontSize: 13,
    color: C.ink,
  },
  itemCategory: {
    fontFamily: FONT.sans,
    fontSize: 11,
    color: C.sub,
  },
  actions: {
    gap: 12,
    paddingBottom: 20,
  },
  btnPrimary: {
    backgroundColor: C.ink,
    paddingVertical: 16,
    alignItems: "center",
  },
  btnPrimaryLabel: {
    fontFamily: FONT.sans,
    fontSize: 10.5,
    letterSpacing: 2.2,
    color: "#fff",
    fontWeight: "500",
  },
  btnGhost: {
    paddingVertical: 12,
    alignItems: "center",
  },
  btnGhostLabel: {
    fontFamily: FONT.sans,
    fontSize: 13,
    color: C.sub,
    textDecorationLine: "underline",
  },
});
