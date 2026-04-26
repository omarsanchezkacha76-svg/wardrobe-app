import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Alert,
  TouchableOpacity,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import Svg, { Path } from "react-native-svg";
import { useAddClothingItem } from "@/hooks/useWardrobe";
import { useImageUpload } from "@/hooks/useImageUpload";
import { ClothingItemForm } from "@/components/wardrobe/ClothingItemForm";
import { clothingItemSchema, type ClothingItemFormData } from "@/utils/validationSchemas";
import { C, FONT } from "@/constants/design";
import type { LabelScanResult } from "@/types/ai.types";
import type { ClothingCategory, Season } from "@/types/wardrobe.types";

function ArrowLeftIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M15 5l-8 7 8 7" />
    </Svg>
  );
}

function CubeIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 3L3 7.5v9L12 21l9-4.5v-9L12 3z" />
      <Path d="M3 7.5L12 12l9-4.5M12 12v9" />
    </Svg>
  );
}

export default function AddItemScreen() {
  const router = useRouter();
  const { scanResult: scanResultParam } = useLocalSearchParams<{ scanResult?: string }>();
  const scanResult: LabelScanResult | null = scanResultParam
    ? JSON.parse(scanResultParam)
    : null;

  const [imageUri, setImageUri] = useState<string | null>(scanResult?.image_url ?? null);
  const [isSaving, setIsSaving] = useState(false);
  const [fromScan] = useState(() => !!scanResult);
  const [showForm, setShowForm] = useState(false);
  const addItem = useAddClothingItem();
  const { uploadClothingImage, isUploading } = useImageUpload();

  const methods = useForm<ClothingItemFormData>({
    resolver: zodResolver(clothingItemSchema),
    defaultValues: {
      color: [],
      season: [],
      care_instructions: [],
      tags: [],
    },
  });

  useEffect(() => {
    console.log("ADD screen mounted", { fromScan, hasResult: !!scanResult });
  }, []);

  useEffect(() => {
    if (!scanResult) return;
    methods.reset({
      type: scanResult.type ?? "",
      category: (scanResult.category as ClothingCategory) ?? "tops",
      brand: scanResult.brand ?? "",
      color: scanResult.colors ?? [],
      season: [],
      material: scanResult.material ?? "",
      size: scanResult.size ?? "",
      care_instructions: scanResult.care_instructions ?? [],
      tags: [],
    });
    if (scanResult.confidence < 0.5) {
      Alert.alert(
        "Confianza baja",
        "La IA tuvo dificultades leyendo la etiqueta. Revisa y corrige los campos."
      );
    }
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
      allowsEditing: true,
      aspect: [4, 5],
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      quality: 1,
      allowsEditing: true,
      aspect: [4, 5],
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const onPickImage = () => {
    Alert.alert("Añadir foto", "Elige una opción", [
      { text: "Cámara", onPress: takePhoto },
      { text: "Galería", onPress: pickImage },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  const onScanLabel = () => {
    router.push("/scan");
  };

  const onSubmit = async (data: ClothingItemFormData) => {
    setIsSaving(true);
    try {
      const itemId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      let imageUrl: string | null = null;
      if (imageUri) {
        imageUrl = await uploadClothingImage(imageUri, itemId);
      }
      await addItem.mutateAsync({
        type: data.type,
        category: data.category as ClothingCategory,
        brand: data.brand ?? null,
        color: data.color,
        season: data.season as Season[],
        material: data.material ?? null,
        size: data.size ?? null,
        care_instructions: data.care_instructions,
        tags: data.tags,
        affiliate_url: data.affiliate_url || null,
        notes: data.notes ?? null,
        image_url: imageUrl,
        thumbnail_url: imageUrl,
        purchase_url: null,
        purchase_price: null,
        is_favorite: false,
      });
      router.back();
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "No se pudo guardar la prenda");
    } finally {
      setIsSaving(false);
    }
  };

  const brand = methods.watch("brand");
  const type = methods.watch("type");
  const size = methods.watch("size");
  const category = methods.watch("category");

  // If we have a scan result, show the result preview first
  if (!fromScan && !showForm) {
    // No scan result — go straight to form mode
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top"]}>
        {/* Header */}
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 22,
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderBottomColor: C.line,
        }}>
          <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
            <ArrowLeftIcon />
          </TouchableOpacity>
          <Text style={{ fontFamily: FONT.sans, fontSize: 10, letterSpacing: 2.2, color: C.sub }}>
            NUEVA PRENDA
          </Text>
          <TouchableOpacity onPress={() => router.push("/scan")} style={{ padding: 6 }}>
            <Text style={{ fontFamily: FONT.sans, fontSize: 10, letterSpacing: 1.8, color: C.ink }}>
              ESCANEAR
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 22, paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
        >
          <FormProvider {...methods}>
            <ClothingItemForm
              imageUri={imageUri}
              onPickImage={onPickImage}
              onScanLabel={onScanLabel}
            />
          </FormProvider>
        </ScrollView>

        <View style={{
          position: "absolute",
          bottom: 0, left: 0, right: 0,
          paddingHorizontal: 22,
          paddingBottom: 36,
          paddingTop: 16,
          backgroundColor: C.bg,
          borderTopWidth: 1,
          borderTopColor: C.line,
        }}>
          <TouchableOpacity
            onPress={methods.handleSubmit(onSubmit)}
            disabled={isSaving || isUploading}
            style={{
              backgroundColor: isSaving || isUploading ? C.sub : C.ink,
              paddingVertical: 16,
              alignItems: "center",
            }}
          >
            <Text style={{
              fontFamily: FONT.sans,
              fontSize: 11,
              letterSpacing: 2.2,
              color: "#fff",
              fontWeight: "500",
            }}>
              {isSaving || isUploading ? "GUARDANDO…" : "AÑADIR AL ARMARIO"}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Scan result preview mode OR form mode
  if (!showForm) {
    // Result preview — shown right after a scan
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top"]}>
        {/* Top bar */}
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 22,
          paddingVertical: 12,
        }}>
          <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
            <ArrowLeftIcon />
          </TouchableOpacity>
          <Text style={{ fontFamily: FONT.sans, fontSize: 10, letterSpacing: 2.2, color: C.sub }}>
            RESULTADO
          </Text>
          <View style={{ width: 32 }} />
        </View>

        {/* Product image — ~55% height */}
        <View style={{ height: "55%", backgroundColor: "#EFECE7", position: "relative" }}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
          ) : scanResult?.image_url ? (
            <Image source={{ uri: scanResult.image_url }} style={{ width: "100%", height: "100%" }} resizeMode="contain" />
          ) : (
            <View style={{ flex: 1, backgroundColor: "#EFECE7" }} />
          )}
        </View>

        {/* Detail panel */}
        <View style={{ flex: 1, paddingHorizontal: 22, paddingTop: 20 }}>
          {brand ? (
            <Text style={{
              fontFamily: FONT.sans,
              fontSize: 10.5,
              letterSpacing: 2.2,
              color: C.sub,
              textTransform: "uppercase",
            }}>
              {brand}
            </Text>
          ) : null}

          <Text style={{
            marginTop: 8,
            fontFamily: FONT.serif,
            fontSize: 26,
            color: C.ink,
            fontStyle: "italic",
            letterSpacing: -0.2,
            lineHeight: 30,
          }}>
            {type || "Prenda escaneada"}
          </Text>

          {(category || size) ? (
            <Text style={{ marginTop: 8, fontFamily: FONT.sans, fontSize: 12, color: C.sub }}>
              {[category, size ? `Talla ${size}` : null].filter(Boolean).join(" · ")}
            </Text>
          ) : null}

          <View style={{ height: 1, backgroundColor: C.line, marginVertical: 18 }} />

          {/* 3D button */}
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/wardrobe/3d")}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              borderWidth: 1,
              borderColor: C.ink,
              paddingVertical: 14,
              marginBottom: 10,
            }}
          >
            <CubeIcon />
            <Text style={{ fontFamily: FONT.sans, fontSize: 11, letterSpacing: 2.2, color: C.ink }}>
              VER EN 3D
            </Text>
          </TouchableOpacity>

          {/* Primary — proceed to form to save */}
          <TouchableOpacity
            onPress={() => setShowForm(true)}
            style={{
              backgroundColor: C.ink,
              paddingVertical: 16,
              alignItems: "center",
            }}
          >
            <Text style={{
              fontFamily: FONT.sans,
              fontSize: 11,
              letterSpacing: 2.2,
              color: "#fff",
              fontWeight: "500",
            }}>
              AÑADIR AL ARMARIO
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.back()}
            style={{ marginTop: 14, padding: 6, alignSelf: "center" }}
          >
            <Text style={{
              fontFamily: FONT.sans,
              fontSize: 12,
              color: C.ink,
              textDecorationLine: "underline",
            }}>
              No es esta prenda
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Full form mode (after "Añadir al armario" is tapped)
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={["top"]}>
      <View style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 22,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: C.line,
      }}>
        <TouchableOpacity onPress={() => setShowForm(false)} style={{ padding: 6 }}>
          <ArrowLeftIcon />
        </TouchableOpacity>
        <Text style={{ fontFamily: FONT.sans, fontSize: 10, letterSpacing: 2.2, color: C.sub }}>
          DETALLES
        </Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 22, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
      >
        <FormProvider {...methods}>
          <ClothingItemForm
            imageUri={imageUri}
            onPickImage={onPickImage}
            onScanLabel={onScanLabel}
          />
        </FormProvider>
      </ScrollView>

      <View style={{
        position: "absolute",
        bottom: 0, left: 0, right: 0,
        paddingHorizontal: 22,
        paddingBottom: 36,
        paddingTop: 16,
        backgroundColor: C.bg,
        borderTopWidth: 1,
        borderTopColor: C.line,
      }}>
        <TouchableOpacity
          onPress={methods.handleSubmit(onSubmit)}
          disabled={isSaving || isUploading}
          style={{
            backgroundColor: isSaving || isUploading ? C.sub : C.ink,
            paddingVertical: 16,
            alignItems: "center",
          }}
        >
          <Text style={{
            fontFamily: FONT.sans,
            fontSize: 11,
            letterSpacing: 2.2,
            color: "#fff",
            fontWeight: "500",
          }}>
            {isSaving || isUploading ? "GUARDANDO…" : "GUARDAR PRENDA"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
