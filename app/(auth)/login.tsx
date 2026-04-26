import { useState } from "react";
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
import { loginSchema, type LoginFormData } from "@/utils/validationSchemas";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { C, FONT } from "@/constants/design";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await signIn(data.email, data.password);
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Comprueba tus credenciales");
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
            <Text style={s.title}>Bienvenida</Text>
            <Text style={s.subtitle}>Accede a tu armario</Text>
          </View>

          {/* Form */}
          <View style={s.form}>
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

            <View style={s.fieldGap} />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Contraseña"
                  placeholder="••••••••"
                  secureTextEntry={!showPassword}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                  rightElement={
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      <Text style={s.toggle}>
                        {showPassword ? "OCULTAR" : "MOSTRAR"}
                      </Text>
                    </TouchableOpacity>
                  }
                />
              )}
            />
          </View>

          {/* Forgot */}
          <TouchableOpacity
            onPress={() => router.push("/(auth)/forgot-password")}
            style={s.forgotWrap}
          >
            <Text style={s.forgot}>¿Has olvidado la contraseña?</Text>
          </TouchableOpacity>

          {/* Submit */}
          <Button
            title="Iniciar sesión"
            onPress={handleSubmit(onSubmit)}
            isLoading={isLoading}
            style={s.submitBtn}
          />

          {/* Register link */}
          <View style={s.registerRow}>
            <Text style={s.registerText}>¿Sin cuenta? </Text>
            <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
              <Text style={s.registerLink}>Regístrate</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bg,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 60,
    paddingBottom: 32,
  },
  back: {
    marginBottom: 40,
  },
  backLabel: {
    fontFamily: FONT.sans,
    fontSize: 13,
    color: C.sub,
  },
  heading: {
    marginBottom: 48,
  },
  title: {
    fontFamily: FONT.serif,
    fontStyle: "italic",
    fontSize: 38,
    color: C.ink,
    letterSpacing: -0.5,
    lineHeight: 42,
  },
  subtitle: {
    fontFamily: FONT.sans,
    fontSize: 13,
    color: C.sub,
    marginTop: 8,
  },
  form: {
    gap: 0,
  },
  fieldGap: {
    height: 28,
  },
  toggle: {
    fontFamily: FONT.sans,
    fontSize: 9,
    letterSpacing: 1.6,
    color: C.sub,
  },
  forgotWrap: {
    alignSelf: "flex-end",
    marginTop: 20,
    marginBottom: 36,
  },
  forgot: {
    fontFamily: FONT.sans,
    fontSize: 12,
    color: C.ink,
    textDecorationLine: "underline",
  },
  submitBtn: {
    width: "100%",
  },
  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 28,
  },
  registerText: {
    fontFamily: FONT.sans,
    fontSize: 13,
    color: C.sub,
  },
  registerLink: {
    fontFamily: FONT.sans,
    fontSize: 13,
    color: C.ink,
    textDecorationLine: "underline",
  },
});
