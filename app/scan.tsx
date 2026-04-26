import { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Animated,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import Svg, { Path, Line } from "react-native-svg";
import { useLabelScan } from "@/hooks/useLabelScan";
import { FONT } from "@/constants/design";

const FRAME_W = 240;
const FRAME_H = 320;
const CORNER = 22;
const STROKE = "#ffffff";
const SW = 1.25;

// ─── SVG Icons ───────────────────────────────────────────────────────────────
function CloseIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"
      stroke="#fff" strokeWidth={SW} strokeLinecap="round">
      <Path d="M5 5l14 14M19 5L5 19" />
    </Svg>
  );
}

function FlashIcon({ on }: { on: boolean }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"
      stroke={on ? "#fff" : "rgba(255,255,255,0.45)"} strokeWidth={SW}
      strokeLinecap="round" strokeLinejoin="round">
      <Path d="M13 2L4.5 13.5H12L11 22L19.5 10.5H12L13 2Z" />
    </Svg>
  );
}

// ─── Corner brackets ─────────────────────────────────────────────────────────
function CornerBrackets() {
  const corners = [
    { top: 0, left: 0, rotate: "0deg" },
    { top: 0, right: 0, rotate: "90deg" },
    { bottom: 0, right: 0, rotate: "180deg" },
    { bottom: 0, left: 0, rotate: "270deg" },
  ] as const;

  return (
    <View style={{ width: FRAME_W, height: FRAME_H }} pointerEvents="none">
      {corners.map((pos, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            width: CORNER,
            height: CORNER,
            borderTopWidth: SW,
            borderLeftWidth: SW,
            borderColor: STROKE,
            ...pos,
            transform: [{ rotate: pos.rotate }],
          }}
        />
      ))}
    </View>
  );
}

export default function ScanScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [flashOn, setFlashOn] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const { scan, isLoading, statusMessage, error, reset } = useLabelScan();

  // ── Permission not yet resolved ─────────────────────────────────────────
  if (!permission) return <View style={{ flex: 1, backgroundColor: "#000" }} />;

  // ── Permission denied ──────────────────────────────────────────────────
  if (!permission.granted) {
    return (
      <View style={perm.root}>
        <Text style={perm.wordmark}>myCloset</Text>
        <Text style={perm.heading}>ACCESO A CÁMARA REQUERIDO</Text>
        <Text style={perm.body}>
          Permite el acceso a la cámara para escanear etiquetas de ropa.
        </Text>
        <TouchableOpacity onPress={requestPermission} style={perm.btn} activeOpacity={0.75}>
          <Text style={perm.btnLabel}>PERMITIR ACCESO</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.back()} style={perm.cancelBtn}>
          <Text style={perm.cancelLabel}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Capture taken — confirm or analyse ────────────────────────────────
  const useCaptured = async () => {
    if (!capturedUri) return;
    console.log("INICIANDO SCAN", capturedUri);
    const result = await scan(capturedUri);
    console.log("RESULTADO SCAN", JSON.stringify(result));
    if (result) {
      console.log("NAVEGANDO A ADD", JSON.stringify(result));
      router.replace({
        pathname: "/(tabs)/wardrobe/add",
        params: { scanResult: JSON.stringify(result) },
      });
    } else {
      Alert.alert(
        "Error al escanear",
        "No se pudo analizar la etiqueta. Inténtalo de nuevo.",
        [
          { text: "Reintentar", onPress: () => { setCapturedUri(null); reset(); } },
          { text: "Cancelar", onPress: () => router.back() },
        ]
      );
    }
  };

  if (capturedUri) {
    return (
      <View style={{ flex: 1, backgroundColor: "#000" }}>
        <CameraView style={{ flex: 1 }} ref={cameraRef} facing="back" />
        <View style={cap.overlay}>
          {isLoading ? (
            <View style={cap.loadingBlock}>
              <View style={cap.progressTrack}>
                <Animated.View style={[cap.progressFill, { width: "60%" }]} />
              </View>
              <Text style={cap.loadingLabel}>
                {statusMessage?.toUpperCase() ?? "ANALIZANDO"}
              </Text>
            </View>
          ) : (
            <View style={cap.confirmBlock}>
              <Text style={cap.confirmHeading}>¿USAR ESTA FOTO?</Text>
              <TouchableOpacity onPress={useCaptured} style={cap.btnPrimary} activeOpacity={0.75}>
                <Text style={cap.btnPrimaryLabel}>ANALIZAR ETIQUETA</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCapturedUri(null)}
                style={cap.btnOutline}
                activeOpacity={0.75}
              >
                <Text style={cap.btnOutlineLabel}>REPETIR</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  }

  // ── Live viewfinder ────────────────────────────────────────────────────
  const takePicture = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.9 });
      if (photo?.uri) setCapturedUri(photo.uri);
    } catch {
      Alert.alert("Error", "No se pudo capturar la foto");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <CameraView
        style={{ flex: 1 }}
        ref={cameraRef}
        facing="back"
        flash={flashOn ? "on" : "off"}
      />

      {/* Overlay */}
      <View style={vf.overlay}>
        <SafeAreaView>
          <View style={vf.topBar}>
            {/* Close */}
            <TouchableOpacity onPress={() => router.back()} style={vf.iconBtn}>
              <CloseIcon />
            </TouchableOpacity>

            {/* Wordmark */}
            <Text style={vf.wordmark}>myCloset</Text>

            {/* Flash toggle — SVG, no emoji */}
            <TouchableOpacity onPress={() => setFlashOn(!flashOn)} style={vf.iconBtn}>
              <FlashIcon on={flashOn} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        {/* Viewfinder + hints */}
        <View style={vf.viewfinderArea}>
          <CornerBrackets />
          <Text style={vf.hint}>APUNTA A LA ETIQUETA</Text>
          <View style={vf.progressTrack}>
            <View style={vf.progressFill} />
          </View>
          <Text style={vf.searching}>BUSCANDO</Text>
        </View>

        {/* Shutter */}
        <View style={vf.shutterArea}>
          <TouchableOpacity onPress={takePicture} style={vf.shutter} activeOpacity={0.8}>
            <View style={vf.shutterInner} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// ─── StyleSheets ─────────────────────────────────────────────────────────────
const perm = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: "#000",
    alignItems: "center", justifyContent: "center", paddingHorizontal: 36,
  },
  wordmark: {
    fontFamily: FONT.serif, fontStyle: "italic",
    fontSize: 22, color: "#fff", marginBottom: 28,
  },
  heading: {
    fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2,
    color: "rgba(255,255,255,0.6)", textAlign: "center", marginBottom: 12,
  },
  body: {
    fontFamily: FONT.sans, fontSize: 13,
    color: "rgba(255,255,255,0.4)", textAlign: "center", lineHeight: 20, marginBottom: 36,
  },
  btn: {
    borderWidth: 1, borderColor: "#fff",
    paddingVertical: 14, paddingHorizontal: 36, marginBottom: 16,
  },
  btnLabel: {
    fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2, color: "#fff",
  },
  cancelBtn: { padding: 8 },
  cancelLabel: {
    fontFamily: FONT.sans, fontSize: 12, color: "rgba(255,255,255,0.4)",
  },
});

const cap = StyleSheet.create({
  overlay: {
    position: "absolute", inset: 0,
    backgroundColor: "rgba(0,0,0,0.72)",
    alignItems: "center", justifyContent: "center",
    paddingHorizontal: 32,
  },
  loadingBlock: { alignItems: "center", gap: 20, width: "100%" },
  progressTrack: {
    width: FRAME_W, height: 1, backgroundColor: "rgba(255,255,255,0.15)",
  },
  progressFill: { height: 1, backgroundColor: "#fff" },
  loadingLabel: {
    fontFamily: FONT.sans, fontSize: 9.5, letterSpacing: 2.6,
    color: "rgba(255,255,255,0.45)",
  },
  confirmBlock: { alignItems: "center", gap: 12, width: "100%" },
  confirmHeading: {
    fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2,
    color: "#fff", marginBottom: 8,
  },
  btnPrimary: {
    backgroundColor: "#fff", paddingVertical: 16,
    width: "100%", alignItems: "center",
  },
  btnPrimaryLabel: {
    fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2, color: "#000", fontWeight: "500",
  },
  btnOutline: {
    borderWidth: 1, borderColor: "rgba(255,255,255,0.4)",
    paddingVertical: 16, width: "100%", alignItems: "center",
  },
  btnOutlineLabel: {
    fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2, color: "#fff",
  },
});

const vf = StyleSheet.create({
  overlay: { position: "absolute", inset: 0 },
  topBar: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22, paddingTop: 8,
  },
  iconBtn: { padding: 6 },
  wordmark: {
    fontFamily: FONT.serif, fontStyle: "italic",
    fontSize: 15, color: "rgba(255,255,255,0.5)",
  },
  viewfinderArea: {
    flex: 1, alignItems: "center", justifyContent: "center", gap: 20,
  },
  hint: {
    fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2.2,
    color: "#fff", fontWeight: "300",
  },
  progressTrack: {
    width: FRAME_W, height: 1, backgroundColor: "rgba(255,255,255,0.15)",
  },
  progressFill: { height: 1, width: 0, backgroundColor: "#fff" },
  searching: {
    fontFamily: FONT.sans, fontSize: 9.5, letterSpacing: 2.6,
    color: "rgba(255,255,255,0.4)", fontWeight: "300",
  },
  shutterArea: { paddingBottom: 56, alignItems: "center" },
  shutter: {
    width: 68, height: 68, borderRadius: 34,
    borderWidth: 1.5, borderColor: "rgba(255,255,255,0.6)",
    alignItems: "center", justifyContent: "center",
  },
  shutterInner: { width: 52, height: 52, borderRadius: 26, backgroundColor: "#fff" },
});
