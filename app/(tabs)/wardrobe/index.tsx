import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import Svg, { Path, Circle } from "react-native-svg";
import { useClothingItems, useDeleteClothingItem, useToggleFavorite } from "@/hooks/useWardrobe";
import { useWardrobeStore } from "@/stores/wardrobeStore";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { C, FONT } from "@/constants/design";
import type { ClothingItem } from "@/types/wardrobe.types";

const CATEGORIES = [
  { key: "all",        label: "TODO" },
  { key: "tops",       label: "TOPS" },
  { key: "bottoms",    label: "PANTALONES" },
  { key: "dresses",    label: "VESTIDOS" },
  { key: "shoes",      label: "CALZADO" },
  { key: "accessories", label: "ACCESORIOS" },
];

function SearchIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx={11} cy={11} r={7} />
      <Path d="M20 20l-4-4" />
    </Svg>
  );
}

function FilterIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M4 6h16M7 12h10M10 18h4" />
    </Svg>
  );
}

function PlusIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.25} strokeLinecap="round">
      <Path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

function GarmentCard({ item, onPress, onLongPress }: {
  item: ClothingItem;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const tone = "#EEEBE6";
  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.85}
      style={{ flex: 1, marginHorizontal: 7 }}
    >
      <View style={{ aspectRatio: 3 / 4, backgroundColor: tone, position: "relative", overflow: "hidden" }}>
        {item.image_url ? (
          <Image
            source={{ uri: item.thumbnail_url ?? item.image_url }}
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />
        ) : (
          <View style={{
            flex: 1,
            backgroundColor: tone,
          }} />
        )}
        {item.is_favorite && (
          <View style={{
            position: "absolute", top: 8, right: 8,
            width: 6, height: 6, borderRadius: 3,
            backgroundColor: C.ink,
          }} />
        )}
      </View>
      <View style={{ marginTop: 10 }}>
        <Text
          numberOfLines={1}
          style={{
            fontFamily: FONT.sans,
            fontSize: 12,
            color: C.ink,
            lineHeight: 17,
          }}
        >
          {item.type}
        </Text>
        {item.brand ? (
          <Text
            numberOfLines={1}
            style={{
              marginTop: 2,
              fontFamily: FONT.sans,
              fontSize: 11,
              color: C.sub,
            }}
          >
            {item.brand}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

export default function WardrobeScreen() {
  const router = useRouter();
  const [activeCat, setActiveCat] = useState("all");
  const { activeFilters, setFilters } = useWardrobeStore();

  const filters = {
    ...activeFilters,
    category: activeCat === "all" ? undefined : (activeCat as any),
  };
  const { data: items = [], isLoading, refetch } = useClothingItems(filters);
  const deleteItem = useDeleteClothingItem();
  const toggleFavorite = useToggleFavorite();

  const handleLongPress = (item: ClothingItem) => {
    Alert.alert(item.brand ?? item.type, "¿Qué quieres hacer?", [
      {
        text: item.is_favorite ? "Quitar favorito" : "Marcar favorito",
        onPress: () =>
          toggleFavorite.mutate({ id: item.id, isFavorite: !item.is_favorite }),
      },
      {
        text: "Editar",
        onPress: () => router.push(`/(tabs)/wardrobe/edit/${item.id}`),
      },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () =>
          Alert.alert("Eliminar prenda", "¿Estás seguro?", [
            { text: "Cancelar", style: "cancel" },
            {
              text: "Eliminar",
              style: "destructive",
              onPress: () => deleteItem.mutate(item.id),
            },
          ]),
      },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  if (isLoading) return <LoadingSpinner fullScreen message="Cargando armario…" />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top"]}>
      {/* Header */}
      <View style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 22,
        paddingTop: 8,
        paddingBottom: 14,
      }}>
        <TouchableOpacity style={{ padding: 6 }}>
          <FilterIcon />
        </TouchableOpacity>

        <Text style={{
          fontFamily: FONT.serif,
          fontSize: 24,
          fontStyle: "italic",
          color: C.ink,
          letterSpacing: -0.2,
        }}>
          myCloset
        </Text>

        <TouchableOpacity style={{ padding: 6 }}>
          <SearchIcon />
        </TouchableOpacity>
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 12, gap: 22 }}
        style={{ borderBottomWidth: 1, borderBottomColor: C.line }}
      >
        {CATEGORIES.map((cat) => {
          const active = cat.key === activeCat;
          return (
            <TouchableOpacity
              key={cat.key}
              onPress={() => setActiveCat(cat.key)}
              style={{
                paddingVertical: 6,
                borderBottomWidth: 1,
                borderBottomColor: active ? C.ink : "transparent",
              }}
            >
              <Text style={{
                fontFamily: FONT.sans,
                fontSize: 10.5,
                letterSpacing: 1.8,
                color: active ? C.ink : C.sub,
              }}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Counter */}
      <View style={{
        flexDirection: "row",
        justifyContent: "flex-end",
        paddingHorizontal: 22,
        paddingTop: 14,
        paddingBottom: 12,
      }}>
        <Text style={{ fontFamily: FONT.sans, fontSize: 11, color: C.sub, letterSpacing: 0.4 }}>
          {items.length === 1 ? "1 prenda" : `${items.length} prendas`}
        </Text>
      </View>

      {/* Grid */}
      {items.length === 0 ? (
        <EmptyState
          emoji="👚"
          title="Tu armario está vacío"
          description="Empieza añadiendo tus prendas para construir tu armario virtual"
          actionLabel="Añadir primera prenda"
          onAction={() => router.push("/(tabs)/wardrobe/add")}
        />
      ) : (
        <FlashList
          data={items}
          numColumns={2}
          keyExtractor={(item) => item.id}
          onRefresh={refetch}
          refreshing={isLoading}
          contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 120 }}
          ItemSeparatorComponent={() => <View style={{ height: 28 }} />}
          renderItem={({ item }) => (
            <GarmentCard
              item={item}
              onPress={() => router.push(`/(tabs)/wardrobe/${item.id}`)}
              onLongPress={() => handleLongPress(item)}
            />
          )}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        onPress={() => router.push("/(tabs)/wardrobe/add")}
        style={{
          position: "absolute",
          bottom: 24,
          right: 22,
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: C.ink,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.18,
          shadowRadius: 11,
          elevation: 8,
        }}
      >
        <PlusIcon />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
