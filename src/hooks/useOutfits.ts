import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { queryClient } from "@/lib/queryClient";
import type { Outfit } from "@/types/wardrobe.types";

export function useOutfits() {
  return useQuery({
    queryKey: ["outfits"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("outfits")
        .select(`
          *,
          outfit_items (
            position,
            clothing_items (*)
          )
        `)
        .order("created_at", { ascending: false });
      if (error) throw error;

      return data.map((outfit: any) => ({
        ...outfit,
        items: outfit.outfit_items
          ?.sort((a: any, b: any) => a.position - b.position)
          .map((oi: any) => oi.clothing_items) ?? [],
      })) as Outfit[];
    },
  });
}

export function useOutfit(id: string) {
  return useQuery({
    queryKey: ["outfit", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("outfits")
        .select(`
          *,
          outfit_items (
            position,
            clothing_items (*)
          )
        `)
        .eq("id", id)
        .single();
      if (error) throw error;
      return {
        ...data,
        items: data.outfit_items
          ?.sort((a: any, b: any) => a.position - b.position)
          .map((oi: any) => oi.clothing_items) ?? [],
      } as Outfit;
    },
    enabled: !!id,
  });
}

interface CreateOutfitInput {
  name: string;
  occasion: string[];
  itemIds: string[];
  isAiGenerated?: boolean;
  aiPrompt?: string;
}

export function useCreateOutfit() {
  return useMutation({
    mutationFn: async (input: CreateOutfitInput) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data: outfit, error: outfitErr } = await supabase
        .from("outfits")
        .insert({
          name: input.name,
          occasion: input.occasion,
          user_id: user!.id,
          is_ai_generated: input.isAiGenerated ?? false,
          ai_prompt: input.aiPrompt ?? null,
        })
        .select()
        .single();
      if (outfitErr) throw outfitErr;

      if (input.itemIds.length > 0) {
        const outfitItems = input.itemIds.map((id, position) => ({
          outfit_id: outfit.id,
          clothing_item_id: id,
          position,
        }));
        const { error: itemsErr } = await supabase
          .from("outfit_items")
          .insert(outfitItems);
        if (itemsErr) throw itemsErr;
      }

      return outfit;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["outfits"] }),
  });
}

export function useDeleteOutfit() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("outfits").delete().eq("id", id);
      if (error) throw error;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["outfits"] });
      const prev = queryClient.getQueryData<Outfit[]>(["outfits"]);
      queryClient.setQueryData(
        ["outfits"],
        (old: Outfit[] | undefined) => old?.filter((o) => o.id !== id)
      );
      return { prev };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["outfits"], ctx.prev);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["outfits"] }),
  });
}

export function useIncrementWearCount() {
  return useMutation({
    mutationFn: async ({ id, type }: { id: string; type: "outfit" | "item" }) => {
      const table = type === "outfit" ? "outfits" : "clothing_items";
      const { data, error } = await supabase
        .from(table)
        .select("wear_count")
        .eq("id", id)
        .single();
      if (error) throw error;
      const { error: updateErr } = await supabase
        .from(table)
        .update({ wear_count: (data.wear_count ?? 0) + 1, last_worn_at: new Date().toISOString() })
        .eq("id", id);
      if (updateErr) throw updateErr;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["outfits"] });
      queryClient.invalidateQueries({ queryKey: ["clothing_items"] });
    },
  });
}
