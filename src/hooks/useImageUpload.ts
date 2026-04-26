import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { compressAndEncode } from "@/utils/imageUtils";
import { uploadToStorage, clothingImagePath } from "@/utils/storageUtils";

export function useImageUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadClothingImage = async (
    localUri: string,
    itemId: string
  ): Promise<string> => {
    setIsUploading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const base64 = await compressAndEncode(localUri);
      const path = clothingImagePath(user!.id, itemId);
      const url = await uploadToStorage("clothing-images", path, base64);
      return url;
    } catch (e: any) {
      setError(e.message ?? "Upload failed");
      throw e;
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadClothingImage, isUploading, error };
}
