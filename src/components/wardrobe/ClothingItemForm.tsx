import { View, Text, ScrollView, TouchableOpacity, TextInput } from "react-native";
import { Controller, useFormContext } from "react-hook-form";
import { Image } from "expo-image";
import { Input } from "@/components/ui/Input";
import { CategoryPicker } from "@/components/wardrobe/CategoryPicker";
import { ColorPicker } from "@/components/wardrobe/ColorPicker";
import { SeasonPicker } from "@/components/wardrobe/SeasonPicker";
import { CARE_INSTRUCTION_OPTIONS } from "@/constants/stylePreferences";
import type { ClothingItemFormData } from "@/utils/validationSchemas";
import type { ClothingCategory, Season } from "@/types/wardrobe.types";

interface ClothingItemFormProps {
  imageUri?: string | null;
  onPickImage: () => void;
  onScanLabel?: () => void;
}

export function ClothingItemForm({
  imageUri,
  onPickImage,
  onScanLabel,
}: ClothingItemFormProps) {
  const {
    control,
    formState: { errors },
    setValue,
    watch,
  } = useFormContext<ClothingItemFormData>();

  const selectedColors = watch("color") ?? [];
  const selectedSeasons = watch("season") ?? [];
  const selectedCareInstructions = watch("care_instructions") ?? [];
  const tags = watch("tags") ?? [];

  const toggleCare = (care: string) => {
    if (selectedCareInstructions.includes(care)) {
      setValue(
        "care_instructions",
        selectedCareInstructions.filter((c) => c !== care)
      );
    } else {
      setValue("care_instructions", [...selectedCareInstructions, care]);
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View className="gap-6 pb-8">
        {/* Image picker */}
        <TouchableOpacity
          onPress={onPickImage}
          className="h-48 bg-gray-100 rounded-2xl items-center justify-center overflow-hidden"
        >
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          ) : (
            <View className="items-center">
              <Text className="text-4xl mb-2">📷</Text>
              <Text className="text-gray-500 font-medium">Tap to add photo</Text>
            </View>
          )}
        </TouchableOpacity>

        {onScanLabel && (
          <TouchableOpacity
            onPress={onScanLabel}
            className="border border-brand-300 rounded-xl py-3 items-center flex-row justify-center gap-2"
          >
            <Text className="text-xl">🔍</Text>
            <Text className="text-brand-600 font-medium">Scan Label with AI</Text>
          </TouchableOpacity>
        )}

        {/* Type */}
        <Controller
          control={control}
          name="type"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Item Type *"
              placeholder="e.g. polo shirt, chinos, sneakers"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.type?.message}
            />
          )}
        />

        {/* Category */}
        <Controller
          control={control}
          name="category"
          render={({ field: { onChange, value } }) => (
            <View>
              <CategoryPicker
                selected={value as ClothingCategory}
                onChange={onChange}
              />
              {errors.category && (
                <Text className="text-red-500 text-xs mt-1">
                  {errors.category.message}
                </Text>
              )}
            </View>
          )}
        />

        {/* Brand */}
        <Controller
          control={control}
          name="brand"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Brand"
              placeholder="e.g. Zara, Nike, H&M"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />

        {/* Colors */}
        <Controller
          control={control}
          name="color"
          render={() => (
            <View>
              <ColorPicker
                selected={selectedColors}
                onChange={(colors) => setValue("color", colors)}
              />
              {errors.color && (
                <Text className="text-red-500 text-xs mt-1">
                  {errors.color.message}
                </Text>
              )}
            </View>
          )}
        />

        {/* Season */}
        <Controller
          control={control}
          name="season"
          render={() => (
            <SeasonPicker
              selected={selectedSeasons as Season[]}
              onChange={(seasons) => setValue("season", seasons)}
            />
          )}
        />

        {/* Material */}
        <Controller
          control={control}
          name="material"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Material"
              placeholder="e.g. 100% Cotton, 60% Polyester"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />

        {/* Size */}
        <Controller
          control={control}
          name="size"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Size"
              placeholder="e.g. M, 32x30, EU 42"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />

        {/* Care Instructions */}
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Care Instructions
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {CARE_INSTRUCTION_OPTIONS.map((care) => {
              const isSelected = selectedCareInstructions.includes(care);
              return (
                <TouchableOpacity
                  key={care}
                  onPress={() => toggleCare(care)}
                  className={`rounded-full px-3 py-1.5 ${
                    isSelected ? "bg-brand-500" : "bg-gray-100"
                  }`}
                >
                  <Text
                    className={`text-xs font-medium ${
                      isSelected ? "text-white" : "text-gray-700"
                    }`}
                  >
                    {care}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Affiliate URL */}
        <Controller
          control={control}
          name="affiliate_url"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Shop Link (optional)"
              placeholder="https://..."
              keyboardType="url"
              autoCapitalize="none"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.affiliate_url?.message}
            />
          )}
        />

        {/* Notes */}
        <Controller
          control={control}
          name="notes"
          render={({ field: { onChange, onBlur, value } }) => (
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-1">Notes</Text>
              <View className="border border-gray-200 rounded-xl px-4 py-3 bg-white">
                <TextInput
                  placeholder="Any additional notes..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={3}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  className="text-base text-gray-900"
                  style={{ minHeight: 72 }}
                />
              </View>
            </View>
          )}
        />
      </View>
    </ScrollView>
  );
}
