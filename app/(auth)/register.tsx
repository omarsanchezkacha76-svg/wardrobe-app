import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterFormData } from "@/utils/validationSchemas";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { C, FONT } from "@/constants/design";

export default function RegisterScreen() {
  const router = useRouter();
  const { signUp, isLoading } = useAuth();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await signUp(data.email, data.password, data.displayName);
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "No se pudo crear la cuenta");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={s.root}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.inner}>
          {/* Back */}
          <TouchableOpacity onPress={() => router.back()} style={s.back}>
            <Text style={s.backLabel}>← Volver</Text>
          </TouchableOpacity>

          {/* Heading */}
          <View style={s.heading}>
            <Text style={s.title}>Crear cuenta</Text>
            <Text style={s.subtitle}>Empieza a organizar tu armario</Text>
          </View>

          {/* Form */}
          <Controller
            control={control}
            name="displayName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Nombre"
                placeholder="Elena Vargas"
                autoCapitalize="words"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.displayName?.message}
              />
            )}
          />

          <View style={s.gap} />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Correo electrónico"
                placeholder="tu@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
              />
            )}
          />

          <View style={s.gap} />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Contraseña"
                placeholder="Mínimo 8 caracteres"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />

          <View style={s.submitWrap}>
            <Button
              title="Crear cuenta"
              onPress={handleSubmit(onSubmit)}
              isLoading={isLoading}
              style={s.submitBtn}
            />
          </View>

          <View style={s.loginRow}>
            <Text style={s.loginText}>¿Ya tienes cuenta? </Text>
            <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
              <Text style={s.loginLink}>Inicia sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  inner: { flex: 1, paddingHorizontal: 28, paddingTop: 60, paddingBottom: 32 },
  back: { marginBottom: 40 },
  backLabel: { fontFamily: FONT.sans, fontSize: 13, color: C.sub },
  heading: { marginBottom: 48 },
  title: {
    fontFamily: FONT.serif, fontStyle: "italic",
    fontSize: 38, color: C.ink, letterSpacing: -0.5, lineHeight: 42,
  },
  subtitle: { fontFamily: FONT.sans, fontSize: 13, color: C.sub, marginTop: 8 },
  gap: { height: 28 },
  submitWrap: { marginTop: 40 },
  submitBtn: { width: "100%" },
  loginRow: { flexDirection: "row", justifyContent: "center", marginTop: 28 },
  loginText: { fontFamily: FONT.sans, fontSize: 13, color: C.sub },
  loginLink: {
    fontFamily: FONT.sans, fontSize: 13, color: C.ink,
    textDecorationLine: "underline",
  },
});
