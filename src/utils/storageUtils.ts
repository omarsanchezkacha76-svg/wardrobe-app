import { decode } from "base64-arraybuffer";
import { supabase } from "@/lib/supabase";

export function clothingImagePath(userId: string, itemId: string): string {
  return `${userId}/${itemId}.jpg`;
}

export function profileAvatarPath(userId: string): string {
  return `${userId}/avatar.jpg`;
}

export async function uploadToStorage(
  bucket: string,
  path: string,
  base64: string,
  contentType = "image/jpeg"
): Promise<string> {
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, decode(base64), { contentType, upsert: true });
  if (error) throw error;

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function deleteFromStorage(
  bucket: string,
  path: string
): Promise<void> {
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw error;
}

export function getPublicUrl(bucket: string, path: string): string {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
