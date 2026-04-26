import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image } from "expo-image";
import Svg, { Path } from "react-native-svg";
import { useClothingItem, useDeleteClothingItem, useToggleFavorite, useUpdateClothingItem } from "@/hooks/useWardrobe";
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

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill={filled ? C.ink : "none"} stroke={C.ink} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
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

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: item, isLoading } = useClothingItem(id);
  const deleteItem = useDeleteClothingItem();
  const toggleFavorite = useToggleFavorite();
  const updateItem = useUpdateClothingItem();

  if (isLoading) return <LoadingSpinner fullScreen />;
  if (!item) return null;

  const handleDelete = () => {
    Alert.alert("Eliminar prenda", "Esta acción no se puede deshacer.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          await deleteItem.mutateAsync(item.id);
          router.back();
        },
      },
    ]);
  };

  const handleWear = () => {
    updateItem.mutate({
      id: item.id,
      updates: {
        wear_count: item.wear_count + 1,
        last_worn_at: new Date().toISOString(),
      },
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top"]}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
          <ArrowLeftIcon />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => toggleFavorite.mutate({ id: item.id, isFavorite: !item.is_favorite })}
          style={{ padding: 6 }}
        >
          <HeartIcon filled={item.is_favorite} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
        {/* Image — full width, 4:5 */}
        <View style={s.imageWrap}>
          {item.image_url ? (
            <Image
              source={{ uri: item.image_url }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          ) : (
            <View style={s.imagePlaceholder} />
          )}
        </View>

        <View style={s.detail}>
          {item.brand ? (
            <Text style={s.brand}>{item.brand.toUpperCase()}</Text>
          ) : null}
          <Text style={s.name}>{item.type}</Text>
          <Text style={s.meta}>
            {[item.category, item.size ? `Talla ${item.size}` : null].filter(Boolean).join(" · ")}
          </Text>

          <View style={s.divider} />

          {/* Stats */}
          <View style={s.statsRow}>
            <View style={s.statItem}>
              <Text style={s.statNum}>{item.wear_count}</Text>
              <Text style={s.statLabel}>VECES USADO</Text>
            </View>
            {item.last_worn_at ? (
              <View style={s.statItem}>
                <Text style={s.statDate}>
                  {format(new Date(item.last_worn_at), "d MMM yyyy", { locale: es })}
                </Text>
                <Text style={s.statLabel}>ÚLTIMO USO</Text>
              </View>
            ) : null}
          </View>

          <View style={s.divider} />

          {/* Details */}
          <View style={s.detailBlock}>
            {item.material ? (
              <View style={s.detailRow}>
                <Text style={s.detailKey}>MATERIAL</Text>
                <Text style={s.detailVal}>{item.material}</Text>
              </View>
            ) : null}

            {item.color.length > 0 ? (
              <View style={s.detailRow}>
                <Text style={s.detailKey}>COLOR</Text>
                <Text style={s.detailVal}>{item.color.join(", ")}</Text>
              </View>
            ) : null}

            {item.season.length > 0 ? (
              <View style={s.detailRow}>
                <Text style={s.detailKey}>TEMPORADA</Text>
                <Text style={s.detailVal}>{item.season.join(", ")}</Text>
              </View>
            ) : null}

            {item.care_instructions.length > 0 ? (
              <View style={s.detailRow}>
                <Text style={s.detailKey}>CUIDADO</Text>
                <Text style={s.detailVal}>{item.care_instructions.join(", ")}</Text>
              </View>
            ) : null}

            {item.notes ? (
              <View style={s.detailRow}>
                <Text style={s.detailKey}>NOTAS</Text>
                <Text style={s.detailVal}>{item.notes}</Text>
              </View>
            ) : null}
          </View>

          <View style={s.divider} />

          {/* Actions */}
          <View style={s.actions}>
            <TouchableOpacity onPress={handleWear} style={s.btnPrimary} activeOpacity={0.75}>
              <Text style={s.btnPrimaryLabel}>MARCAR COMO USADO HOY</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push(`/(tabs)/wardrobe/edit/${item.id}`)}
              style={s.btnOutline}
              activeOpacity={0.75}
            >
              <EditIcon />
              <Text style={s.btnOutlineLabel}>EDITAR PRENDA</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleDelete} style={s.btnGhost} activeOpacity={0.75}>
              <Text style={s.btnGhostLabel}>Eliminar prenda</Text>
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
  imageWrap: {
    width: "100%",
    aspectRatio: 4 / 5,
    backgroundColor: "#EEEBE6",
  },
  imagePlaceholder: {
    flex: 1,
    backgroundColor: "#EEEBE6",
  },
  detail: {
    paddingHorizontal: 22,
    paddingTop: 22,
  },
  brand: {
    fontFamily: FONT.sans,
    fontSize: 10.5,
    letterSpacing: 2.2,
    color: C.sub,
    marginBottom: 6,
  },
  name: {
    fontFamily: FONT.serif,
    fontStyle: "italic",
    fontSize: 28,
    color: C.ink,
    letterSpacing: -0.2,
    lineHeight: 32,
    marginBottom: 8,
  },
  meta: {
    fontFamily: FONT.sans,
    fontSize: 12,
    color: C.sub,
    marginBottom: 20,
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
  detailBlock: {
    gap: 14,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  detailKey: {
    fontFamily: FONT.sans,
    fontSize: 9.5,
    letterSpacing: 1.6,
    color: C.sub,
    flex: 1,
  },
  detailVal: {
    fontFamily: FONT.sans,
    fontSize: 13,
    color: C.ink,
    flex: 2,
    textAlign: "right",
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
  btnOutline: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: C.ink,
    paddingVertical: 16,
  },
  btnOutlineLabel: {
    fontFamily: FONT.sans,
    fontSize: 10.5,
    letterSpacing: 2.2,
    color: C.ink,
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
