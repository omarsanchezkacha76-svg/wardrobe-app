import { useEffect, useReducer, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { supabase } from "@/lib/supabase";
import { C, FONT } from "@/constants/design";

// ─── Types ──────────────────────────────────────────────────────────────────

interface InspirationPiece {
  type: string;
  category: string;
  color_family: string;
  description: string;
}

type Answer = "yes" | "no" | "unsure";

interface SessionState {
  sessionId: string | null;
  pieces: InspirationPiece[];
  currentIndex: number;
  answers: Answer[];
  savedItemIds: string[];
  status: "identifying" | "questioning" | "saving" | "complete" | "error";
  errorMessage: string | null;
}

type SessionAction =
  | { type: "INIT"; pieces: InspirationPiece[]; sessionId: string }
  | { type: "ANSWER"; answer: Answer; savedItemId?: string }
  | { type: "SET_STATUS"; status: SessionState["status"]; errorMessage?: string }
  | { type: "RESUME"; session: { id: string; identified_pieces: InspirationPiece[]; answers: Answer[] } };

function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case "INIT":
      return {
        ...state,
        sessionId: action.sessionId,
        pieces: action.pieces,
        currentIndex: 0,
        answers: [],
        savedItemIds: [],
        status: "questioning",
        errorMessage: null,
      };
    case "RESUME":
      return {
        ...state,
        sessionId: action.session.id,
        pieces: action.session.identified_pieces,
        currentIndex: action.session.answers.length,
        answers: action.session.answers,
        savedItemIds: [],
        status: "questioning",
        errorMessage: null,
      };
    case "ANSWER": {
      const newAnswers = [...state.answers, action.answer];
      const newSaved = action.savedItemId
        ? [...state.savedItemIds, action.savedItemId]
        : state.savedItemIds;
      const nextIndex = state.currentIndex + 1;
      const done = nextIndex >= state.pieces.length;
      return {
        ...state,
        answers: newAnswers,
        savedItemIds: newSaved,
        currentIndex: nextIndex,
        status: done ? "complete" : "questioning",
      };
    }
    case "SET_STATUS":
      return {
        ...state,
        status: action.status,
        errorMessage: action.errorMessage ?? null,
      };
    default:
      return state;
  }
}

const initialState: SessionState = {
  sessionId: null,
  pieces: [],
  currentIndex: 0,
  answers: [],
  savedItemIds: [],
  status: "identifying",
  errorMessage: null,
};

// ─── Icons ──────────────────────────────────────────────────────────────────

function ArrowLeftIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"
      stroke={C.ink} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M15 5l-8 7 8 7" />
    </Svg>
  );
}

// ─── Screen ─────────────────────────────────────────────────────────────────

export default function InspirationSessionScreen() {
  const router = useRouter();
  const { imageUri } = useLocalSearchParams<{ imageUri: string }>();
  const [state, dispatch] = useReducer(sessionReducer, initialState);

  // Orphan recovery — check for in_progress sessions on mount.
  // Gracefully handles the case where the table doesn't exist yet.
  useEffect(() => {
    const checkOrphan = async () => {
      try {
        const { data } = await supabase
          .from("inspiration_sessions")
          .select("id, created_at, identified_pieces, answers")
          .eq("status", "in_progress")
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (data) {
          Alert.alert(
            "Sesión incompleta",
            "Tienes una sesión de inspiración sin terminar. ¿Quieres continuarla?",
            [
              {
                text: "Abandonar",
                style: "destructive",
                onPress: async () => {
                  await supabase
                    .from("inspiration_sessions")
                    .update({ status: "abandoned" })
                    .eq("id", data.id);
                  startNewSession();
                },
              },
              {
                text: "Continuar",
                onPress: () => {
                  dispatch({
                    type: "RESUME",
                    session: {
                      id: data.id,
                      identified_pieces: data.identified_pieces ?? [],
                      answers: data.answers ?? [],
                    },
                  });
                },
              },
            ],
          );
        } else {
          startNewSession();
        }
      } catch {
        // Table may not exist yet during development; proceed with new session.
        startNewSession();
      }
    };

    checkOrphan();
  }, []);

  const startNewSession = useCallback(async () => {
    if (!imageUri) {
      dispatch({ type: "SET_STATUS", status: "error", errorMessage: "No se recibió ninguna imagen." });
      return;
    }
    dispatch({ type: "SET_STATUS", status: "identifying" });

    try {
      const { data, error } = await supabase.functions.invoke("claude-proxy", {
        body: { action: "parse_inspiration", payload: { imageUri } },
      });
      if (error) throw new Error(error.message);

      const pieces: InspirationPiece[] = data?.pieces ?? [];
      if (pieces.length < 1) {
        dispatch({ type: "SET_STATUS", status: "error", errorMessage: "No pudimos identificar prendas en esta imagen. Inténtalo con otra captura." });
        return;
      }

      // Persist session — silently continues if table doesn't exist yet.
      let sessionId = `local-${Date.now()}`;
      try {
        const { data: inserted } = await supabase
          .from("inspiration_sessions")
          .insert({ identified_pieces: pieces, answers: [], status: "in_progress" })
          .select("id")
          .single();
        if (inserted?.id) sessionId = inserted.id;
      } catch {
        // Non-fatal — session continues without DB persistence.
      }

      dispatch({ type: "INIT", pieces, sessionId });
    } catch (e: any) {
      dispatch({ type: "SET_STATUS", status: "error", errorMessage: e.message ?? "Error al analizar la imagen." });
    }
  }, [imageUri]);

  const handleAnswer = useCallback(async (answer: Answer) => {
    const piece = state.pieces[state.currentIndex];
    let savedItemId: string | undefined;

    if (answer === "yes") {
      dispatch({ type: "SET_STATUS", status: "saving" });
      try {
        const { data: inserted, error } = await supabase
          .from("clothing_items")
          .insert({
            type: piece.type,
            category: piece.category,
            color: [piece.color_family],
            season: ["all"],
            care_instructions: [],
            tags: ["inspiracion"],
            is_favorite: false,
            notes: piece.description ?? null,
            image_url: null,
            thumbnail_url: null,
            brand: null,
            material: null,
            size: null,
            purchase_url: null,
            purchase_price: null,
            affiliate_url: null,
          })
          .select("id")
          .single();
        if (error) throw error;
        savedItemId = inserted?.id;
      } catch (e: any) {
        Alert.alert("Error al guardar", e.message ?? "No se pudo añadir la prenda.");
      }
    }

    // Update session answers in DB (non-fatal if table missing).
    const newAnswers = [...state.answers, answer];
    if (state.sessionId && !state.sessionId.startsWith("local-")) {
      const isLast = state.currentIndex + 1 >= state.pieces.length;
      await supabase
        .from("inspiration_sessions")
        .update({
          answers: newAnswers,
          ...(isLast ? { status: "complete", completed_at: new Date().toISOString() } : {}),
        })
        .eq("id", state.sessionId)
        .then(() => {})
        .catch(() => {});
    }

    dispatch({ type: "ANSWER", answer, savedItemId });
    dispatch({ type: "SET_STATUS", status: state.currentIndex + 1 >= state.pieces.length ? "complete" : "questioning" });
  }, [state]);

  // ── Render ──────────────────────────────────────────────────────────────

  if (state.status === "identifying") {
    return (
      <SafeAreaView style={s.centered} edges={["top"]}>
        <ActivityIndicator size="large" color={C.ink} />
        <Text style={s.loadingLabel}>Analizando el look…</Text>
      </SafeAreaView>
    );
  }

  if (state.status === "saving") {
    return (
      <SafeAreaView style={s.centered} edges={["top"]}>
        <ActivityIndicator size="large" color={C.ink} />
        <Text style={s.loadingLabel}>Guardando prenda…</Text>
      </SafeAreaView>
    );
  }

  if (state.status === "error") {
    return (
      <SafeAreaView style={s.root} edges={["top"]}>
        <View style={s.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
            <ArrowLeftIcon />
          </TouchableOpacity>
        </View>
        <View style={s.errorContainer}>
          <Text style={s.errorTitle}>Algo salió mal</Text>
          <Text style={s.errorBody}>{state.errorMessage}</Text>
          <TouchableOpacity onPress={startNewSession} style={s.primaryBtn} activeOpacity={0.75}>
            <Text style={s.primaryBtnLabel}>REINTENTAR</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.back()} style={s.tertiaryBtn} activeOpacity={0.75}>
            <Text style={s.tertiaryBtnLabel}>Volver</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (state.status === "complete") {
    const savedCount = state.savedItemIds.length;
    return (
      <SafeAreaView style={s.root} edges={["top"]}>
        <View style={s.topBar}>
          <View style={{ width: 32 }} />
          <Text style={s.topBarTitle}>SESIÓN COMPLETADA</Text>
          <View style={{ width: 32 }} />
        </View>
        <View style={s.completeContainer}>
          <Text style={s.completeTitle}>
            {savedCount > 0
              ? `Tu armario está actualizado`
              : "Sesión completada"}
          </Text>
          {savedCount > 0 ? (
            <Text style={s.completeBody}>
              {savedCount === 1 ? "1 prenda añadida" : `${savedCount} prendas añadidas`} a tu armario
            </Text>
          ) : (
            <Text style={s.completeBody}>No añadiste ninguna prenda esta vez.</Text>
          )}

          <TouchableOpacity
            onPress={() => router.replace("/(tabs)/wardrobe")}
            style={s.primaryBtn}
            activeOpacity={0.75}
          >
            <Text style={s.primaryBtnLabel}>VER MI ARMARIO</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.replace("/(tabs)/inspiracion")}
            style={s.tertiaryBtn}
            activeOpacity={0.75}
          >
            <Text style={s.tertiaryBtnLabel}>Añadir otro look</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Questioning state
  const piece = state.pieces[state.currentIndex];
  const progress = `${state.currentIndex + 1} / ${state.pieces.length}`;

  return (
    <SafeAreaView style={s.root} edges={["top"]}>
      <View style={s.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <ArrowLeftIcon />
        </TouchableOpacity>
        <Text style={s.progressLabel}>{progress}</Text>
        <View style={{ width: 32 }} />
      </View>

      <View style={s.divider} />

      {/* Progress bar */}
      <View style={s.progressTrack}>
        <View
          style={[
            s.progressFill,
            { width: `${((state.currentIndex) / state.pieces.length) * 100}%` },
          ]}
        />
      </View>

      <View style={s.questionContainer}>
        <Text style={s.sectionLabel}>¿LO TIENES?</Text>
        <Text style={s.questionText}>
          ¿Tienes algo parecido a{"\n"}
          <Text style={s.pieceHighlight}>{piece?.description ?? piece?.type}</Text>?
        </Text>
      </View>

      <View style={s.divider} />

      <View style={s.chips}>
        <TouchableOpacity
          onPress={() => handleAnswer("yes")}
          style={s.chipPrimary}
          activeOpacity={0.75}
        >
          <Text style={s.chipPrimaryLabel}>SÍ, TENGO ALGO SIMILAR</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleAnswer("no")}
          style={s.chipSecondary}
          activeOpacity={0.75}
        >
          <Text style={s.chipSecondaryLabel}>NO TENGO</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleAnswer("unsure")}
          style={s.chipTertiary}
          activeOpacity={0.75}
        >
          <Text style={s.chipTertiaryLabel}>No estoy segura</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  centered: { flex: 1, backgroundColor: C.bg, alignItems: "center", justifyContent: "center", gap: 16 },

  topBar: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 22, paddingVertical: 14,
  },
  backBtn: { padding: 6 },
  topBarTitle: { fontFamily: FONT.sans, fontSize: 9.5, letterSpacing: 2.2, color: C.sub },
  progressLabel: { fontFamily: FONT.sans, fontSize: 11, color: C.sub, letterSpacing: 1.2 },

  divider: { height: 1, backgroundColor: C.line },

  progressTrack: { height: 1, backgroundColor: C.line },
  progressFill: { height: 1, backgroundColor: C.ink },

  questionContainer: { paddingHorizontal: 22, paddingTop: 40, paddingBottom: 32, gap: 16 },
  sectionLabel: { fontFamily: FONT.sans, fontSize: 9.5, letterSpacing: 2.2, color: C.sub },
  questionText: {
    fontFamily: FONT.serif, fontStyle: "italic",
    fontSize: 28, color: C.ink, letterSpacing: -0.3, lineHeight: 36,
  },
  pieceHighlight: { color: C.ink },

  chips: { paddingHorizontal: 22, paddingTop: 28, gap: 12 },

  chipPrimary: {
    backgroundColor: C.ink, paddingVertical: 16, alignItems: "center",
  },
  chipPrimaryLabel: { fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2.2, color: "#fff" },

  chipSecondary: {
    borderWidth: 1, borderColor: C.ink, paddingVertical: 16, alignItems: "center",
  },
  chipSecondaryLabel: { fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2.2, color: C.ink },

  chipTertiary: { paddingVertical: 16, alignItems: "center" },
  chipTertiaryLabel: {
    fontFamily: FONT.sans, fontSize: 13, color: C.sub, textDecorationLine: "underline",
  },

  loadingLabel: { fontFamily: FONT.sans, fontSize: 13, color: C.sub, letterSpacing: 0.5 },

  errorContainer: { flex: 1, paddingHorizontal: 22, justifyContent: "center", gap: 16 },
  errorTitle: { fontFamily: FONT.serif, fontStyle: "italic", fontSize: 24, color: C.ink },
  errorBody: { fontFamily: FONT.sans, fontSize: 13, color: C.sub, lineHeight: 20 },

  completeContainer: { flex: 1, paddingHorizontal: 22, justifyContent: "center", gap: 16 },
  completeTitle: { fontFamily: FONT.serif, fontStyle: "italic", fontSize: 28, color: C.ink, letterSpacing: -0.3 },
  completeBody: { fontFamily: FONT.sans, fontSize: 13, color: C.sub, lineHeight: 20 },

  primaryBtn: { backgroundColor: C.ink, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  primaryBtnLabel: { fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2.2, color: "#fff" },

  tertiaryBtn: { paddingVertical: 12, alignItems: "center" },
  tertiaryBtnLabel: {
    fontFamily: FONT.sans, fontSize: 13, color: C.ink, textDecorationLine: "underline",
  },
});
