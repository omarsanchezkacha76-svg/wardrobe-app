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
import { useOutfitSuggestions } from "@/hooks/useOutfitSuggestions";
import { useCreateOutfit } from "@/hooks/useOutfits";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { C, FONT } from "@/constants/design";
import type { OutfitSuggestion } from "@/types/ai.types";

// ─── Occasion data ────────────────────────────────────────────────────────────
const OCCASIONS = [
  "Trabajo",
  "Casual",
  "Noche",
  "Deporte",
  "Evento",
  "Viaje",
];

// ─── Suggestion card ─────────────────────────────────────────────────────────
function SuggestionCard({
  suggestion,
  onSave,
}: {
  suggestion: OutfitSuggestion;
  onSave: () => void;
}) {
  const items = suggestion.items ?? [];

  return (
    <View style={sc.card}>
      {/* Triptych strip */}
      <View style={sc.strip}>
        {items.slice(0, 3).map((it, j) => (
          <View
            key={it.clothing_item_id ?? j}
            style={[sc.panel, j > 0 && sc.panelBorder]}
          >
            <View style={sc.panelPlaceholder} />
          </View>
        ))}
        {/* Fill empty panels if fewer than 3 items */}
        {Array.from({ length: Math.max(0, 3 - items.length) }).map((_, j) => (
          <View
            key={`empty-${j}`}
            style={[sc.panel, sc.panelBorder, sc.panelPlaceholder]}
          />
        ))}
      </View>

      {/* Meta */}
      <View style={sc.meta}>
        <View style={sc.metaLeft}>
          <Text style={sc.outfitName} numberOfLines={1}>
            {suggestion.outfit_name}
          </Text>
          <Text style={sc.occasion}>{suggestion.occasion}</Text>
          {suggestion.style_notes ? (
            <Text style={sc.notes} numberOfLines={2}>
              {suggestion.style_notes}
            </Text>
          ) : null}
        </View>

        <TouchableOpacity onPress={onSave} style={sc.saveBtn} activeOpacity={0.75}>
          <Text style={sc.saveBtnLabel}>GUARDAR</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const sc = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 20,
  },
  strip: {
    flexDirection: "row",
    aspectRatio: 16 / 9,
    backgroundColor: C.bg2,
    overflow: "hidden",
  },
  panel: {
    flex: 1,
    backgroundColor: "#EEEBE6",
  },
  panelBorder: {
    borderLeftWidth: 1,
    borderLeftColor: C.line,
  },
  panelImage: {
    width: "100%",
    height: "100%",
  },
  panelPlaceholder: {
    flex: 1,
    backgroundColor: "#EEEBE6",
  },
  meta: {
    padding: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
  },
  metaLeft: { flex: 1, gap: 4 },
  outfitName: {
    fontFamily: FONT.serif,
    fontStyle: "italic",
    fontSize: 16,
    color: C.ink,
    letterSpacing: -0.1,
  },
  occasion: {
    fontFamily: FONT.sans,
    fontSize: 10,
    letterSpacing: 1.4,
    color: C.sub,
    textTransform: "uppercase",
  },
  notes: {
    fontFamily: FONT.sans,
    fontSize: 12,
    color: C.sub,
    lineHeight: 18,
    marginTop: 4,
  },
  saveBtn: {
    borderWidth: 1,
    borderColor: C.ink,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: "flex-start",
  },
  saveBtnLabel: {
    fontFamily: FONT.sans,
    fontSize: 9,
    letterSpacing: 1.8,
    color: C.ink,
  },
});

// ─── Main screen ─────────────────────────────────────────────────────────────
export default function SuggestionsScreen() {
  const { suggestions, generate, isLoading, error, clear } = useOutfitSuggestions();
  const createOutfit = useCreateOutfit();
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [mood, setMood] = useState("");
  const [moodFocused, setMoodFocused] = useState(false);

  const toggleOccasion = (o: string) => {
    setSelectedOccasions((prev) =>
      prev.includes(o) ? prev.filter((x) => x !== o) : [...prev, o],
    );
  };

  const handleGenerate = async () => {
    if (selectedOccasions.length === 0) {
      Alert.alert("Selecciona una ocasión", "Elige al menos una ocasión para continuar.");
      return;
    }
    await generate({
      occasion: selectedOccasions.join(", "),
      mood: mood || undefined,
    });
  };

  const handleSave = async (suggestion: OutfitSuggestion) => {
    try {
      await createOutfit.mutateAsync({
        name: suggestion.outfit_name,
        occasion: [suggestion.occasion],
        itemIds: suggestion.items.map((i) => i.clothing_item_id),
        isAiGenerated: true,
        aiPrompt: `Ocasión: ${suggestion.occasion}`,
      });
      Alert.alert("Guardado", `"${suggestion.outfit_name}" añadido a tus outfits.`);
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "No se pudo guardar el outfit");
    }
  };

  return (
    <SafeAreaView style={s.root} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ───────────────────────────────────────────── */}
        <View style={s.header}>
          <Text style={s.title}>Estilista</Text>
          <Text style={s.subtitle}>
            Sugerencias de outfits basadas en tu armario
          </Text>
        </View>

        <View style={s.divider} />

        {/* ── Occasion picker ───────────────────────────────────── */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>OCASIÓN</Text>
          <View style={s.occasionGrid}>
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

        {/* ── Mood / context ───────────────────────────────────── */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>CONTEXTO (OPCIONAL)</Text>
          <View style={[s.moodInput, moodFocused && s.moodInputFocused]}>
            <TextInput
              placeholder="Ej: cómodo pero elegante, tarde lluviosa…"
              placeholderTextColor={C.sub}
              value={mood}
              onChangeText={setMood}
              onFocus={() => setMoodFocused(true)}
              onBlur={() => setMoodFocused(false)}
              multiline
              numberOfLines={2}
              style={s.moodText}
            />
          </View>
        </View>

        <View style={s.divider} />

        {/* ── Actions ─────────────────────────────────────────── */}
        <View style={s.actionRow}>
          <TouchableOpacity
            onPress={handleGenerate}
            disabled={isLoading}
            style={[s.generateBtn, isLoading && s.generateBtnDisabled]}
            activeOpacity={0.75}
          >
            <Text style={s.generateBtnLabel}>
              {isLoading ? "GENERANDO…" : "GENERAR OUTFITS"}
            </Text>
          </TouchableOpacity>

          {suggestions.length > 0 && (
            <TouchableOpacity
              onPress={clear}
              style={s.clearBtn}
              activeOpacity={0.75}
            >
              <Text style={s.clearBtnLabel}>BORRAR</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ── Error ─────────────────────────────────────────────── */}
        {error ? (
          <View style={s.errorBox}>
            <Text style={s.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* ── Loading ───────────────────────────────────────────── */}
        {isLoading ? (
          <LoadingSpinner message="Tu estilista está pensando…" />
        ) : null}

        {/* ── Empty state ───────────────────────────────────────── */}
        {!isLoading && suggestions.length === 0 && !error ? (
          <View style={s.emptyState}>
            <View style={s.emptyRule} />
            <Text style={s.emptyTitle}>Tu estilista te espera</Text>
            <Text style={s.emptySub}>
              Selecciona una ocasión y genera outfits personalizados de tu armario.
            </Text>
          </View>
        ) : null}

        {/* ── Results ───────────────────────────────────────────── */}
        {suggestions.length > 0 ? (
          <View style={s.results}>
            <Text style={s.resultsLabel}>
              {suggestions.length} SUGERENCIA{suggestions.length > 1 ? "S" : ""}
            </Text>
            {suggestions.map((sug, idx) => (
              <SuggestionCard
                key={idx}
                suggestion={sug}
                onSave={() => handleSave(sug)}
              />
            ))}

            {/* Generate more */}
            <TouchableOpacity
              onPress={handleGenerate}
              disabled={isLoading}
              style={s.moreBtn}
              activeOpacity={0.75}
            >
              <Text style={s.moreBtnLabel}>GENERAR MÁS</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  header: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 20 },
  title: {
    fontFamily: FONT.serif, fontStyle: "italic",
    fontSize: 34, color: C.ink, letterSpacing: -0.5, lineHeight: 36,
  },
  subtitle: { fontFamily: FONT.sans, fontSize: 13, color: C.sub, marginTop: 6 },

  divider: { height: 1, backgroundColor: C.line },

  section: { paddingHorizontal: 22, paddingVertical: 22 },
  sectionLabel: {
    fontFamily: FONT.sans, fontSize: 9.5, letterSpacing: 1.8,
    color: C.sub, marginBottom: 16,
  },

  // occasion
  occasionGrid: {
    flexDirection: "row", flexWrap: "wrap", gap: 10,
  },
  occasionChip: {
    borderWidth: 1, borderColor: C.line,
    paddingVertical: 10, paddingHorizontal: 18,
  },
  occasionChipActive: {
    borderColor: C.ink, backgroundColor: C.ink,
  },
  occasionLabel: {
    fontFamily: FONT.sans, fontSize: 10, letterSpacing: 1.6, color: C.sub,
  },
  occasionLabelActive: { color: "#fff" },

  // mood
  moodInput: {
    borderBottomWidth: 1, borderBottomColor: C.line,
    paddingBottom: 12,
  },
  moodInputFocused: { borderBottomColor: C.ink },
  moodText: {
    fontFamily: FONT.sans, fontSize: 14, color: C.ink,
    minHeight: 52, padding: 0, textAlignVertical: "top",
  },

  // actions
  actionRow: {
    flexDirection: "row", gap: 12, paddingHorizontal: 22, paddingVertical: 22,
  },
  generateBtn: {
    flex: 1, backgroundColor: C.ink, paddingVertical: 16,
    alignItems: "center",
  },
  generateBtnDisabled: { opacity: 0.5 },
  generateBtnLabel: {
    fontFamily: FONT.sans, fontSize: 10.5, letterSpacing: 2.2, color: "#fff",
  },
  clearBtn: {
    borderWidth: 1, borderColor: C.line,
    paddingVertical: 16, paddingHorizontal: 20, alignItems: "center",
  },
  clearBtnLabel: {
    fontFamily: FONT.sans, fontSize: 10.5, letterSpacing: 1.8, color: C.sub,
  },

  // error
  errorBox: {
    marginHorizontal: 22, borderWidth: 1, borderColor: C.line,
    padding: 14, marginBottom: 16,
  },
  errorText: { fontFamily: FONT.sans, fontSize: 12, color: C.ink, lineHeight: 18 },

  // empty
  emptyState: {
    alignItems: "center", paddingHorizontal: 40, paddingVertical: 56, gap: 16,
  },
  emptyRule: { width: 32, height: 1, backgroundColor: C.line },
  emptyTitle: {
    fontFamily: FONT.serif, fontStyle: "italic",
    fontSize: 20, color: C.ink, textAlign: "center",
  },
  emptySub: {
    fontFamily: FONT.sans, fontSize: 13, color: C.sub,
    textAlign: "center", lineHeight: 20,
  },

  // results
  results: { paddingHorizontal: 22, paddingTop: 8 },
  resultsLabel: {
    fontFamily: FONT.sans, fontSize: 9.5, letterSpacing: 1.8,
    color: C.sub, marginBottom: 20,
  },
  moreBtn: {
    borderWidth: 1, borderColor: C.line,
    paddingVertical: 16, alignItems: "center", marginTop: 4,
  },
  moreBtnLabel: {
    fontFamily: FONT.sans, fontSize: 10.5, letterSpacing: 2, color: C.sub,
  },
});
