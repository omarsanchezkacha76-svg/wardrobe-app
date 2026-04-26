import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import Svg, { Path } from "react-native-svg";
import { useProfile, useUpdateProfile, useUploadAvatar } from "@/hooks/useProfile";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { SizeInputs } from "@/components/profile/SizeInputs";
import { StylePreferencePicker } from "@/components/profile/StylePreferencePicker";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { C, FONT } from "@/constants/design";
import type { Sizes, StylePrefs, StylePreference } from "@/types/profile.types";

const DEFAULT_SIZES: Sizes = { top: null, bottom: null, shoes: null, dress: null, outerwear: null };
const DEFAULT_PREFS: StylePrefs = { styles: [], favorite_colors: [], favorite_brands: [], avoid_colors: [], budget_range: null };

function ArrowLeftIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M15 5l-8 7 8 7" />
    </Svg>
  );
}

export default function EditProfileScreen() {
  const router = useRouter();
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadAvatar();

  const [displayName, setDisplayName] = useState("");
  const [sizes, setSizes] = useState<Sizes>(DEFAULT_SIZES);
  const [stylePrefs, setStylePrefs] = useState<StylePrefs>(DEFAULT_PREFS);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name ?? "");
      setSizes(profile.sizes_json ?? DEFAULT_SIZES);
      setStylePrefs(profile.style_prefs_json ?? DEFAULT_PREFS);
    }
  }, [profile]);

  const handlePickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso necesario", "Permite el acceso a fotos para actualizar tu avatar.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert("Nombre requerido", "Introduce tu nombre para continuar.");
      return;
    }
    try {
      if (avatarUri) {
        await uploadAvatar.mutateAsync(avatarUri);
      }
      await updateProfile.mutateAsync({
        display_name: displayName.trim(),
        sizes_json: sizes,
        style_prefs_json: stylePrefs,
      });
      router.back();
    } catch (e: any) {
      Alert.alert("Error al guardar", e.message ?? "Inténtalo de nuevo.");
    }
  };

  const isSaving = updateProfile.isPending || uploadAvatar.isPending;
  const currentAvatarUri = avatarUri ?? profile?.avatar_url ?? null;
  const initial = (displayName || "?")[0]?.toUpperCase() ?? "?";

  if (isLoading) return <LoadingSpinner fullScreen message="Cargando perfil…" />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top"]}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
          <ArrowLeftIcon />
        </TouchableOpacity>
        <Text style={s.headerTitle}>EDITAR PERFIL</Text>
        <View style={{ width: 32 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ paddingBottom: 60 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Avatar */}
          <View style={s.avatarSection}>
            <TouchableOpacity onPress={handlePickAvatar} activeOpacity={0.8} style={s.avatarWrap}>
              {currentAvatarUri ? (
                <Image
                  source={{ uri: currentAvatarUri }}
                  style={s.avatar}
                />
              ) : (
                <View style={s.avatarPlaceholder}>
                  <Text style={s.avatarInitial}>{initial}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePickAvatar} activeOpacity={0.75}>
              <Text style={s.changePhoto}>CAMBIAR FOTO</Text>
            </TouchableOpacity>
          </View>

          <View style={s.divider} />

          {/* Display name */}
          <View style={s.section}>
            <Text style={s.sectionLabel}>NOMBRE</Text>
            <Input
              label=""
              placeholder="Tu nombre"
              value={displayName}
              onChangeText={setDisplayName}
              autoCapitalize="words"
            />
          </View>

          <View style={s.divider} />

          {/* Sizes */}
          <View style={s.section}>
            <Text style={s.sectionLabel}>TALLAS</Text>
            <SizeInputs sizes={sizes} onChange={setSizes} />
          </View>

          <View style={s.divider} />

          {/* Style preferences */}
          <View style={s.section}>
            <Text style={s.sectionLabel}>ESTILO</Text>
            <StylePreferencePicker
              selected={stylePrefs.styles}
              onChange={(styles) => setStylePrefs((p) => ({ ...p, styles: styles as StylePreference[] }))}
            />
          </View>

          <View style={s.divider} />

          <View style={s.submitWrap}>
            <Button
              title="Guardar cambios"
              onPress={handleSave}
              isLoading={isSaving}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },
  headerTitle: {
    fontFamily: FONT.sans,
    fontSize: 10,
    letterSpacing: 2.2,
    color: C.sub,
  },
  avatarSection: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 14,
  },
  avatarWrap: {},
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontFamily: FONT.serif,
    fontStyle: "italic",
    fontSize: 30,
    color: "#fff",
  },
  changePhoto: {
    fontFamily: FONT.sans,
    fontSize: 9.5,
    letterSpacing: 1.8,
    color: C.sub,
  },
  divider: { height: 1, backgroundColor: C.line },
  section: {
    paddingHorizontal: 22,
    paddingVertical: 22,
    gap: 16,
  },
  sectionLabel: {
    fontFamily: FONT.sans,
    fontSize: 9.5,
    letterSpacing: 1.8,
    color: C.sub,
  },
  submitWrap: {
    paddingHorizontal: 22,
    paddingVertical: 22,
  },
});
