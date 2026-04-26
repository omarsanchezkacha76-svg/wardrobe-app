import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Svg, { Path, Circle, Rect } from "react-native-svg";
import { useAuthStore } from "@/stores/authStore";
import { useClothingItems } from "@/hooks/useWardrobe";
import { useOutfits } from "@/hooks/useOutfits";
import { ClothingItemCard } from "@/components/wardrobe/ClothingItemCard";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { C, FONT } from "@/constants/design";

// ─── Thin-line SVG icons ────────────────────────────────────────────────────
function IconHanger() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"
      stroke={C.ink} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 4a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" />
      <Path d="M12 4v4M3 20l9-8 9 8H3z" />
    </Svg>
  );
}

function IconLayers() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"
      stroke={C.ink} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 2L2 7l10 5 10-5-10-5z" />
      <Path d="M2 17l10 5 10-5" />
      <Path d="M2 12l10 5 10-5" />
    </Svg>
  );
}

function IconSparkle() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"
      stroke={C.ink} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </Svg>
  );
}

function ChevronRight() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none"
      stroke={C.sub} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M9 5l7 7-7 7" />
    </Svg>
  );
}

// ─── Quick action row ────────────────────────────────────────────────────────
const QUICK_ACTIONS = [
  { icon: <IconHanger />,  label: "Añadir prenda",   sub: "Amplía tu armario",         route: "/(tabs)/wardrobe/add" as const },
  { icon: <IconLayers />,  label: "Crear outfit",    sub: "Combina tus prendas",        route: "/(tabs)/outfits/builder" as const },
  { icon: <IconSparkle />, label: "Estilista IA",    sub: "Sugerencias personalizadas", route: "/(tabs)/suggestions" as const },
];

export default function HomeScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const { data: items = [], isLoading: itemsLoading } = useClothingItems({});
  const { data: outfits = [], isLoading: outfitsLoading } = useOutfits();

  const isLoading = itemsLoading || outfitsLoading;
  const recentItems = items.slice(0, 4);
  const name = profile?.display_name?.split(" ")[0] ?? null;

  if (isLoading) return <LoadingSpinner fullScreen message="Cargando…" />;

  return (
    <SafeAreaView style={s.root} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ─────────────────────────────────────────────── */}
        <View style={s.header}>
          <Text style={s.wordmark}>myCloset</Text>
          {name ? (
            <Text style={s.greeting}>Buenos días, {name}</Text>
          ) : null}
        </View>

        <View style={s.divider} />

        {/* ── Stats strip ─────────────────────────────────────────── */}
        <View style={s.statsRow}>
          <View style={s.statCell}>
            <Text style={s.statNum}>{items.length}</Text>
            <Text style={s.statLabel}>PRENDAS</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statCell}>
            <Text style={s.statNum}>{outfits.length}</Text>
            <Text style={s.statLabel}>OUTFITS</Text>
          </View>
        </View>

        <View style={s.divider} />

        {/* ── Quick Actions ────────────────────────────────────────── */}
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>ACCIONES</Text>
        </View>

        <View style={s.actionsList}>
          {QUICK_ACTIONS.map((action, i) => (
            <View key={action.label}>
              <TouchableOpacity
                onPress={() => router.push(action.route)}
                style={s.actionRow}
                activeOpacity={0.7}
              >
                <View style={s.actionIcon}>{action.icon}</View>
                <View style={s.actionText}>
                  <Text style={s.actionLabel}>{action.label}</Text>
                  <Text style={s.actionSub}>{action.sub}</Text>
                </View>
                <ChevronRight />
              </TouchableOpacity>
              {i < QUICK_ACTIONS.length - 1 && <View style={s.divider} />}
            </View>
          ))}
        </View>

        <View style={s.divider} />

        {/* ── Recently Added ──────────────────────────────────────── */}
        {recentItems.length > 0 ? (
          <View style={{ marginTop: 36 }}>
            <View style={s.sectionHeaderRow}>
              <Text style={s.sectionTitle}>AÑADIDO RECIENTEMENTE</Text>
              <TouchableOpacity onPress={() => router.push("/(tabs)/wardrobe")}>
                <Text style={s.seeAll}>Ver todo</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.recentList}
            >
              {recentItems.map((item) => (
                <View key={item.id} style={s.recentCard}>
                  <ClothingItemCard
                    item={item}
                    size="sm"
                    onPress={() => router.push(`/(tabs)/wardrobe/${item.id}`)}
                  />
                </View>
              ))}
            </ScrollView>
          </View>
        ) : (
          /* ── Empty wardrobe CTA ─────────────────────────────────── */
          <View style={s.emptyCta}>
            <Text style={s.emptyCtaTitle}>Empieza tu armario</Text>
            <Text style={s.emptyCtaSub}>
              Añade tu primera prenda para recibir sugerencias de outfits personalizadas.
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/wardrobe/add")}
              style={s.emptyCtaBtn}
              activeOpacity={0.75}
            >
              <Text style={s.emptyCtaBtnLabel}>AÑADIR PRIMERA PRENDA</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  // header
  header: { paddingHorizontal: 22, paddingTop: 24, paddingBottom: 20 },
  wordmark: {
    fontFamily: FONT.serif, fontStyle: "italic",
    fontSize: 32, color: C.ink, letterSpacing: -0.3,
  },
  greeting: {
    fontFamily: FONT.sans, fontSize: 13, color: C.sub, marginTop: 6,
  },

  divider: { height: 1, backgroundColor: C.line },

  // stats
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 22,
    paddingVertical: 24,
  },
  statCell: { flex: 1, gap: 4 },
  statDivider: { width: 1, backgroundColor: C.line, marginHorizontal: 24 },
  statNum: {
    fontFamily: FONT.serif, fontSize: 42, color: C.ink,
    letterSpacing: -1, lineHeight: 46,
  },
  statLabel: {
    fontFamily: FONT.sans, fontSize: 9,
    letterSpacing: 1.8, color: C.sub,
  },

  // section header
  sectionHeader: { paddingHorizontal: 22, paddingTop: 28, paddingBottom: 12 },
  sectionHeaderRow: {
    flexDirection: "row", alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 22, paddingTop: 0, paddingBottom: 12,
  },
  sectionTitle: {
    fontFamily: FONT.sans, fontSize: 9.5, letterSpacing: 1.8, color: C.sub,
  },
  seeAll: {
    fontFamily: FONT.sans, fontSize: 12, color: C.ink,
    textDecorationLine: "underline",
  },

  // actions
  actionsList: {},
  actionRow: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 22, paddingVertical: 18, gap: 16,
  },
  actionIcon: { width: 24, alignItems: "center" },
  actionText: { flex: 1, gap: 3 },
  actionLabel: { fontFamily: FONT.sans, fontSize: 14, color: C.ink },
  actionSub: { fontFamily: FONT.sans, fontSize: 12, color: C.sub },

  // recent
  recentList: { paddingHorizontal: 22, paddingTop: 12, gap: 12, paddingBottom: 4 },
  recentCard: { width: 110 },

  // empty CTA
  emptyCta: {
    margin: 22,
    borderWidth: 1,
    borderColor: C.line,
    padding: 28,
    alignItems: "center",
    gap: 12,
    marginTop: 36,
  },
  emptyCtaTitle: {
    fontFamily: FONT.serif, fontStyle: "italic",
    fontSize: 20, color: C.ink, textAlign: "center",
  },
  emptyCtaSub: {
    fontFamily: FONT.sans, fontSize: 13, color: C.sub,
    textAlign: "center", lineHeight: 20,
  },
  emptyCtaBtn: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: C.ink,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  emptyCtaBtnLabel: {
    fontFamily: FONT.sans, fontSize: 10, letterSpacing: 1.8, color: C.ink,
  },
});
