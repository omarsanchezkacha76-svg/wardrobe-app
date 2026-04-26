import { View, Text, TouchableOpacity, Alert, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import Svg, { Path } from "react-native-svg";
import { useOutfits, useDeleteOutfit } from "@/hooks/useOutfits";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { C, FONT } from "@/constants/design";
import type { Outfit } from "@/types/wardrobe.types";
import { format } from "date-fns";
import { es } from "date-fns/locale";

function PlusIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.25} strokeLinecap="round">
      <Path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

function SparkleIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </Svg>
  );
}

function OutfitRow({ outfit, onPress, onLongPress }: {
  outfit: Outfit;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const items = outfit.items ?? [];
  const dateStr = outfit.created_at
    ? format(new Date(outfit.created_at), "d MMM yyyy", { locale: es })
    : "";

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.85}
      style={{ marginBottom: 28 }}
    >
      {/* Outfit strip — 16:9, panels side by side */}
      <View style={{
        width: "100%",
        aspectRatio: 16 / 9,
        backgroundColor: C.bg2,
        flexDirection: "row",
        overflow: "hidden",
      }}>
        {items.length > 0 ? (
          items.slice(0, 3).map((it, j) => (
            <View
              key={it.id ?? j}
              style={{
                flex: 1,
                borderLeftWidth: j === 0 ? 0 : 1,
                borderLeftColor: C.line,
                backgroundColor: "#EEEBE6",
                overflow: "hidden",
              }}
            >
              {it.image_url ? (
                <Image
                  source={{ uri: it.thumbnail_url ?? it.image_url }}
                  style={{ width: "100%", height: "100%" }}
                  resizeMode="cover"
                />
              ) : null}
            </View>
          ))
        ) : (
          // Placeholder panels
          [0, 1, 2].map((j) => (
            <View
              key={j}
              style={{
                flex: 1,
                borderLeftWidth: j === 0 ? 0 : 1,
                borderLeftColor: C.line,
                backgroundColor: j === 0 ? "#EFECE7" : j === 1 ? "#E8E5DE" : "#E7E4DD",
              }}
            />
          ))
        )}
      </View>

      {/* Meta row */}
      <View style={{
        marginTop: 10,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "baseline",
      }}>
        <Text style={{ fontFamily: FONT.sans, fontSize: 12, color: C.ink, flex: 1 }} numberOfLines={1}>
          {outfit.name}
        </Text>
        <Text style={{ fontFamily: FONT.sans, fontSize: 11, letterSpacing: 1.8, color: C.sub }}>
          {items.length} PRENDAS
        </Text>
      </View>
      {dateStr ? (
        <Text style={{ fontFamily: FONT.sans, fontSize: 11, color: C.sub, marginTop: 2, letterSpacing: 0.2 }}>
          {dateStr}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

export default function OutfitsScreen() {
  const router = useRouter();
  const { data: outfits = [], isLoading, refetch } = useOutfits();
  const deleteOutfit = useDeleteOutfit();

  const handleLongPress = (outfit: Outfit) => {
    Alert.alert(outfit.name, "¿Qué quieres hacer?", [
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () =>
          Alert.alert("Eliminar outfit", "¿Estás seguro?", [
            { text: "Cancelar", style: "cancel" },
            {
              text: "Eliminar",
              style: "destructive",
              onPress: () => deleteOutfit.mutate(outfit.id),
            },
          ]),
      },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  if (isLoading) return <LoadingSpinner fullScreen message="Cargando outfits…" />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top"]}>
      {/* Header */}
      <View style={{ paddingHorizontal: 22, paddingTop: 20, paddingBottom: 10 }}>
        <Text style={{
          fontFamily: FONT.serif,
          fontSize: 34,
          fontStyle: "italic",
          color: C.ink,
          letterSpacing: -0.5,
          lineHeight: 36,
        }}>
          Outfits
        </Text>
        <Text style={{ marginTop: 6, fontFamily: FONT.sans, fontSize: 12, color: C.sub }}>
          {outfits.length === 1 ? "1 look guardado" : `${outfits.length} looks guardados`}
        </Text>
      </View>

      <View style={{ height: 1, backgroundColor: C.line, marginHorizontal: 22 }} />

      {/* AI stylist CTA */}
      <TouchableOpacity
        onPress={() => router.push("/(tabs)/suggestions")}
        activeOpacity={0.75}
        style={{
          flexDirection: "row", alignItems: "center", gap: 12,
          paddingHorizontal: 22, paddingVertical: 16,
        }}
      >
        <SparkleIcon />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FONT.sans, fontSize: 13, color: C.ink }}>Estilista IA</Text>
          <Text style={{ fontFamily: FONT.sans, fontSize: 11, color: C.sub, marginTop: 2 }}>
            Genera outfits de tu armario
          </Text>
        </View>
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={C.sub} strokeWidth={1.25} strokeLinecap="round">
          <Path d="M9 5l7 7-7 7" />
        </Svg>
      </TouchableOpacity>

      <View style={{ height: 1, backgroundColor: C.line, marginHorizontal: 22 }} />

      {outfits.length === 0 ? (
        <EmptyState
          emoji="✨"
          title="Sin outfits aún"
          description="Crea tu primer outfit combinando prendas de tu armario"
          actionLabel="Crear outfit"
          onAction={() => router.push("/(tabs)/outfits/builder")}
        />
      ) : (
        <FlashList
          data={outfits}
          keyExtractor={(o) => o.id}
          onRefresh={refetch}
          refreshing={isLoading}
          contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 18, paddingBottom: 120 }}
          renderItem={({ item }) => (
            <OutfitRow
              outfit={item}
              onPress={() => router.push(`/(tabs)/outfits/${item.id}`)}
              onLongPress={() => handleLongPress(item)}
            />
          )}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        onPress={() => router.push("/(tabs)/outfits/builder")}
        style={{
          position: "absolute",
          right: 22,
          bottom: 24,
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
