import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { C, FONT } from "@/constants/design";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={s.root}>
      {/* Wordmark block — editorial, centered */}
      <View style={s.hero}>
        {/* Decorative rule */}
        <View style={s.rule} />

        <Text style={s.brand}>myCloset</Text>

        <View style={s.rule} />

        <Text style={s.tagline}>
          Tu armario.{"\n"}Tu estilo.
        </Text>
      </View>

      {/* CTA block — pinned bottom */}
      <View style={s.actions}>
        <TouchableOpacity
          onPress={() => router.push("/(auth)/register")}
          style={s.btnPrimary}
          activeOpacity={0.75}
        >
          <Text style={s.btnPrimaryLabel}>CREAR CUENTA</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/(auth)/login")}
          style={s.btnOutline}
          activeOpacity={0.75}
        >
          <Text style={s.btnOutlineLabel}>INICIAR SESIÓN</Text>
        </TouchableOpacity>

        <Text style={s.legal}>
          Al continuar aceptas nuestros Términos de Servicio y Política de Privacidad.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bg,
    paddingHorizontal: 32,
  },
  hero: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
  },
  rule: {
    width: 40,
    height: 1,
    backgroundColor: C.line,
  },
  brand: {
    fontFamily: FONT.serif,
    fontStyle: "italic",
    fontSize: 48,
    color: C.ink,
    letterSpacing: -0.5,
    textAlign: "center",
  },
  tagline: {
    fontFamily: FONT.sans,
    fontSize: 13,
    letterSpacing: 0.5,
    color: C.sub,
    textAlign: "center",
    lineHeight: 22,
  },
  actions: {
    paddingBottom: 24,
    gap: 12,
  },
  btnPrimary: {
    backgroundColor: C.ink,
    paddingVertical: 18,
    alignItems: "center",
  },
  btnPrimaryLabel: {
    fontFamily: FONT.sans,
    fontSize: 11,
    letterSpacing: 2.2,
    color: "#fff",
  },
  btnOutline: {
    borderWidth: 1,
    borderColor: C.line,
    paddingVertical: 18,
    alignItems: "center",
  },
  btnOutlineLabel: {
    fontFamily: FONT.sans,
    fontSize: 11,
    letterSpacing: 2.2,
    color: C.ink,
  },
  legal: {
    fontFamily: FONT.sans,
    fontSize: 11,
    color: C.sub,
    textAlign: "center",
    lineHeight: 17,
    marginTop: 8,
  },
});
