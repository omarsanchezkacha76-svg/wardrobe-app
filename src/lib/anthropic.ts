import { supabase } from "@/lib/supabase";
import type { LabelScanResult, OutfitSuggestion } from "@/types/ai.types";
import type { ClothingItem } from "@/types/wardrobe.types";
import type { Profile } from "@/types/profile.types";

const PROXY_TIMEOUT_MS = 30_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error("Tiempo de espera agotado. Inténtalo de nuevo.")),
        ms,
      )
    ),
  ]);
}

export async function scanClothingLabel(
  base64Image: string
): Promise<LabelScanResult> {
  const { data, error } = await withTimeout(
    supabase.functions.invoke("claude-proxy", {
      body: { action: "scan_label", payload: { base64Image } },
    }),
    PROXY_TIMEOUT_MS,
  );
  if (error) throw new Error(error.message);
  return data as LabelScanResult;
}

export async function generateOutfitSuggestions(
  wardrobeItems: ClothingItem[],
  profile: Profile,
  prompt: { occasion: string; weather?: string; mood?: string }
): Promise<OutfitSuggestion[]> {
  const { data, error } = await withTimeout(
    supabase.functions.invoke("claude-proxy", {
      body: { action: "outfit_suggestions", payload: { wardrobeItems, profile, prompt } },
    }),
    PROXY_TIMEOUT_MS,
  );
  if (error) throw new Error(error.message);

  const suggestions = data as OutfitSuggestion[];
  const validItemIds = new Set(wardrobeItems.map((i) => i.id));
  return suggestions.map((s) => ({
    ...s,
    items: s.items.filter((i) => validItemIds.has(i.clothing_item_id)),
  }));
}
