import { useState } from "react";
import { generateOutfitSuggestions } from "@/lib/anthropic";
import { getMissingItemAffiliateLinks } from "@/lib/amazon";
import { useClothingItems } from "@/hooks/useWardrobe";
import { useAuthStore } from "@/stores/authStore";
import type { OutfitSuggestion } from "@/types/ai.types";

interface SuggestionPrompt {
  occasion: string;
  weather?: string;
  mood?: string;
}

export function useOutfitSuggestions() {
  const [suggestions, setSuggestions] = useState<OutfitSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { data: items = [] } = useClothingItems();
  const { profile } = useAuthStore();

  const generate = async (prompt: SuggestionPrompt) => {
    if (!profile) {
      setError("Please complete your profile before generating suggestions");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const raw = await generateOutfitSuggestions(items, profile, prompt);
      const withLinks = raw.map((suggestion) => ({
        ...suggestion,
        missing_items: suggestion.missing_items.map((missing) => ({
          ...missing,
          affiliate_links: getMissingItemAffiliateLinks(
            missing.search_query,
            missing.type
          ),
        })),
      }));
      setSuggestions((prev) => [...prev, ...withLinks]);
    } catch (e: any) {
      setError(e.message ?? "Failed to generate suggestions");
    } finally {
      setIsLoading(false);
    }
  };

  const clear = () => setSuggestions([]);

  return { suggestions, generate, isLoading, error, clear };
}
