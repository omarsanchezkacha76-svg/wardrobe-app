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
import { forgotPasswordSchema, type ForgotPasswordFormData } from "@/utils/validationSchemas";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { C, FONT } from "@/constants/design";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { resetPassword, isLoading } = useAuth();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      await resetPassword(data.email);
      Alert.alert(
        "Correo enviado",
        "Revisa tu bandeja de entrada para restablecer la contraseña.",
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "No se pudo enviar el correo");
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
          <TouchableOpacity onPress={() => router.back()} style={s.back}>
            <Text style={s.backLabel}>← Volver</Text>
          </TouchableOpacity>

          <View style={s.heading}>
            <Text style={s.title}>Contraseña olvidada</Text>
            <Text style={s.subtitle}>
              Te enviamos un enlace para restablecerla.
            </Text>
          </View>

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

          <View style={s.submitWrap}>
            <Button
              title="Enviar enlace"
              onPress={handleSubmit(onSubmit)}
              isLoading={isLoading}
              style={s.submitBtn}
            />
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
  subtitle: { fontFamily: FONT.sans, fontSize: 13, color: C.sub, marginTop: 8, lineHeight: 20 },
  submitWrap: { marginTop: 40 },
  submitBtn: { width: "100%" },
});
