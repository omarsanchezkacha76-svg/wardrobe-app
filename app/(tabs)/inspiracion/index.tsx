import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import Svg, { Path } from "react-native-svg";
import { C, FONT } from "@/constants/design";

function ImageIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"
      stroke={C.sub} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M21 15l-5-5L5 21" />
      <Path d="M3 3h18v18H3z" />
      <Path d="M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
    </Svg>
  );
}

export default function InspirationHomeScreen() {
  const router = useRouter();

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsEditing: false,
    });
    if (!result.canceled) {
      router.push({
        pathname: "/(tabs)/inspiracion/session",
        params: { imageUri: result.assets[0].uri },
      });
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: false,
    });
    if (!result.canceled) {
      router.push({
        pathname: "/(tabs)/inspiracion/session",
        params: { imageUri: result.assets[0].uri },
      });
    }
  };

  return (
    <SafeAreaView style={s.root} edges={["top"]}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.title}>Inspiración</Text>
        <Text style={s.subtitle}>
          Comparte un look de TikTok o Instagram y descubre qué ya tienes en tu armario
        </Text>
      </View>

      <View style={s.divider} />

      {/* Upload zone */}
      <View style={s.uploadZone}>
        <View style={s.uploadIcon}>
          <ImageIcon />
        </View>
        <Text style={s.uploadHint}>Comparte una captura de pantalla de un look</Text>

        <TouchableOpacity onPress={pickImage} style={s.primaryBtn} activeOpacity={0.75}>
          <Text style={s.primaryBtnLabel}>SUBIR CAPTURA</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={takePhoto} style={s.secondaryBtn} activeOpacity={0.75}>
          <Text style={s.secondaryBtnLabel}>USAR CÁMARA</Text>
        </TouchableOpacity>

        <Text style={s.hint}>
          TikTok no permite acceder al vídeo directamente.{"\n"}Comparte una captura de pantalla desde la app.
        </Text>
      </View>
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
  subtitle: { fontFamily: FONT.sans, fontSize: 13, color: C.sub, marginTop: 6, lineHeight: 20 },

  divider: { height: 1, backgroundColor: C.line },

  uploadZone: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 16,
  },

  uploadIcon: { marginBottom: 8 },

  uploadHint: {
    fontFamily: FONT.sans, fontSize: 13, color: C.sub,
    textAlign: "center", lineHeight: 20,
  },

  primaryBtn: {
    width: "100%",
    backgroundColor: C.ink,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  primaryBtnLabel: {
    fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2.2, color: "#fff",
  },

  secondaryBtn: {
    width: "100%",
    borderWidth: 1, borderColor: C.ink,
    paddingVertical: 16,
    alignItems: "center",
  },
  secondaryBtnLabel: {
    fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2.2, color: C.ink,
  },

  hint: {
    fontFamily: FONT.sans, fontSize: 11, color: C.sub,
    textAlign: "center", lineHeight: 17, marginTop: 8,
  },
});
