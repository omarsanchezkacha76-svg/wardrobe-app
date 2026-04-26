import { useEffect, useState } from "react";
import { View, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import { useClothingItem, useUpdateClothingItem } from "@/hooks/useWardrobe";
import { useImageUpload } from "@/hooks/useImageUpload";
import { ClothingItemForm } from "@/components/wardrobe/ClothingItemForm";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { clothingItemSchema, type ClothingItemFormData } from "@/utils/validationSchemas";
import type { ClothingCategory, Season } from "@/types/wardrobe.types";

export default function EditItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: item, isLoading } = useClothingItem(id);
  const updateItem = useUpdateClothingItem();
  const { uploadClothingImage, isUploading } = useImageUpload();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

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
    if (item) {
      methods.reset({
        type: item.type,
        category: item.category,
        brand: item.brand ?? "",
        color: item.color,
        season: item.season,
        material: item.material ?? "",
        size: item.size ?? "",
        care_instructions: item.care_instructions,
        tags: item.tags,
        affiliate_url: item.affiliate_url ?? "",
        notes: item.notes ?? "",
      });
      setImageUri(item.image_url);
    }
  }, [item]);

  const onPickImage = () => {
    Alert.alert("Change Photo", "Choose an option", [
      {
        text: "Camera",
        onPress: async () => {
          const result = await ImagePicker.launchCameraAsync({ quality: 1, allowsEditing: true, aspect: [4, 5] });
          if (!result.canceled) setImageUri(result.assets[0].uri);
        },
      },
      {
        text: "Photo Library",
        onPress: async () => {
          const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 1, allowsEditing: true, aspect: [4, 5] });
          if (!result.canceled) setImageUri(result.assets[0].uri);
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const onSubmit = async (data: ClothingItemFormData) => {
    setIsSaving(true);
    try {
      let imageUrl = item?.image_url ?? null;
      if (imageUri && imageUri !== item?.image_url) {
        imageUrl = await uploadClothingImage(imageUri, id);
      }
      await updateItem.mutateAsync({
        id,
        updates: {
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
        },
      });
      router.back();
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        keyboardShouldPersistTaps="handled"
      >
        <FormProvider {...methods}>
          <ClothingItemForm
            imageUri={imageUri}
            onPickImage={onPickImage}
          />
        </FormProvider>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-white border-t border-gray-100">
        <Button
          title="Save Changes"
          onPress={methods.handleSubmit(onSubmit)}
          isLoading={isSaving || isUploading}
        />
      </View>
    </SafeAreaView>
  );
}
