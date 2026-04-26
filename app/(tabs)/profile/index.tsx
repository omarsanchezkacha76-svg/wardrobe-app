import { View, Text, Image, ScrollView, Alert, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { useAuthStore } from "@/stores/authStore";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { C, FONT } from "@/constants/design";

function ChevronRight() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={C.sub} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M9 5l7 7-7 7" />
    </Svg>
  );
}

function Divider() {
  return <View style={{ height: 1, backgroundColor: C.line }} />;
}

function ListRow({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 18,
      }}
    >
      <Text style={{ fontFamily: FONT.sans, fontSize: 14, color: C.ink }}>
        {label}
      </Text>
      <ChevronRight />
    </TouchableOpacity>
  );
}

function AvatarCircle({ url, name }: { url: string | null; name: string | null }) {
  const initial = (name ?? "?")[0]?.toUpperCase() ?? "?";

  if (url) {
    return (
      <Image
        source={{ uri: url }}
        style={{ width: 64, height: 64, borderRadius: 32 }}
      />
    );
  }

  return (
    <View style={{
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: C.ink,
      alignItems: "center",
      justifyContent: "center",
    }}>
      <Text style={{
        fontFamily: FONT.serif,
        fontStyle: "italic",
        fontSize: 26,
        color: "#fff",
      }}>
        {initial}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: profile, isLoading } = useProfile();
  const { signOut, isLoading: signingOut } = useAuth();

  const handleSignOut = () => {
    Alert.alert("Cerrar sesión", "¿Estás seguro?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Cerrar sesión", style: "destructive", onPress: signOut },
    ]);
  };

  if (isLoading) return <LoadingSpinner fullScreen message="Cargando perfil…" />;

  const displayName = profile?.display_name ?? null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <View style={{ paddingHorizontal: 22, paddingTop: 20, paddingBottom: 20 }}>
          <Text style={{
            fontFamily: FONT.serif,
            fontStyle: "italic",
            fontSize: 34,
            color: C.ink,
            letterSpacing: -0.5,
            lineHeight: 36,
          }}>
            Perfil
          </Text>
        </View>

        <Divider />

        {/* User block */}
        <View style={{
          paddingHorizontal: 22,
          paddingTop: 28,
          paddingBottom: 30,
          flexDirection: "row",
          alignItems: "center",
          gap: 18,
        }}>
          <AvatarCircle url={profile?.avatar_url ?? null} name={displayName} />
          <View style={{ flex: 1 }}>
            <Text style={{
              fontFamily: FONT.serif,
              fontSize: 20,
              color: C.ink,
              letterSpacing: -0.2,
            }}>
              {displayName ?? "Sin nombre"}
            </Text>
            <Text style={{
              marginTop: 4,
              fontFamily: FONT.sans,
              fontSize: 12,
              color: C.sub,
            }}>
              {user?.email ?? ""}
            </Text>
          </View>
        </View>

        <Divider />

        {/* Section label */}
        <View style={{ paddingHorizontal: 22, paddingTop: 22, paddingBottom: 10 }}>
          <Text style={{
            fontFamily: FONT.sans,
            fontSize: 10,
            letterSpacing: 2.2,
            color: C.sub,
          }}>
            CUENTA
          </Text>
        </View>

        {/* List items */}
        <View style={{ paddingHorizontal: 22 }}>
          <ListRow label="Mis tallas" onPress={() => router.push("/(tabs)/profile/edit")} />
          <Divider />
          <ListRow label="Estilo preferido" onPress={() => router.push("/(tabs)/profile/edit")} />
          <Divider />
          <ListRow label="Marcas favoritas" onPress={() => router.push("/(tabs)/profile/edit")} />
          <Divider />
          <ListRow label="Historial de escaneos" />
          <Divider />
          <ListRow label="Ajustes" />
        </View>

        <View style={{ height: 32 }} />

        {/* Sesión section */}
        <View style={{ paddingHorizontal: 22, paddingBottom: 10 }}>
          <Text style={{
            fontFamily: FONT.sans,
            fontSize: 10,
            letterSpacing: 2.2,
            color: C.sub,
            paddingVertical: 8,
          }}>
            SESIÓN
          </Text>
        </View>

        <Divider />
        <View style={{ paddingHorizontal: 22 }}>
          <TouchableOpacity
            onPress={handleSignOut}
            disabled={signingOut}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 18,
            }}
          >
            <Text style={{ fontFamily: FONT.sans, fontSize: 14, color: signingOut ? C.sub : C.ink }}>
              {signingOut ? "Cerrando sesión…" : "Cerrar sesión"}
            </Text>
            <ChevronRight />
          </TouchableOpacity>
        </View>
        <Divider />

        {/* Footer wordmark */}
        <View style={{ paddingTop: 32, paddingBottom: 16, alignItems: "center" }}>
          <Text style={{
            fontFamily: FONT.serif,
            fontStyle: "italic",
            fontSize: 13,
            color: C.sub,
          }}>
            myCloset · v1.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
