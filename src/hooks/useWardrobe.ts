import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { queryClient } from "@/lib/queryClient";
import type { ClothingItem, WardrobeFilters } from "@/types/wardrobe.types";

export function useClothingItems(filters: WardrobeFilters = {}) {
  return useQuery({
    queryKey: ["clothing_items", filters],
    queryFn: async () => {
      let query = supabase
        .from("clothing_items")
        .select("*")
        .order("created_at", { ascending: false });

      if (filters.category) query = query.eq("category", filters.category);
      if (filters.colors?.length)
        query = query.overlaps("color", filters.colors);
      if (filters.seasons?.length)
        query = query.overlaps("season", filters.seasons);
      if (filters.isFavorite) query = query.eq("is_favorite", true);
      if (filters.search) {
        query = query.or(
          `brand.ilike.%${filters.search}%,type.ilike.%${filters.search}%`
        );
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as ClothingItem[];
    },
  });
}

export function useClothingItem(id: string) {
  return useQuery({
    queryKey: ["clothing_item", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clothing_items")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as ClothingItem;
    },
    enabled: !!id,
  });
}

type CreateItemInput = Omit<
  ClothingItem,
  "id" | "user_id" | "created_at" | "updated_at" | "wear_count" | "last_worn_at"
>;

export function useAddClothingItem() {
  return useMutation({
    mutationFn: async (item: CreateItemInput) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from("clothing_items")
        .insert({ ...item, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data as ClothingItem;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["clothing_items"] }),
  });
}

export function useUpdateClothingItem() {
  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<ClothingItem>;
    }) => {
      const { data, error } = await supabase
        .from("clothing_items")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as ClothingItem;
    },
    onSuccess: (item) => {
      queryClient.invalidateQueries({ queryKey: ["clothing_items"] });
      queryClient.invalidateQueries({ queryKey: ["clothing_item", item.id] });
    },
  });
}

export function useDeleteClothingItem() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("clothing_items")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["clothing_items"] });
      const prev = queryClient.getQueryData<ClothingItem[]>(["clothing_items"]);
      queryClient.setQueriesData(
        { queryKey: ["clothing_items"] },
        (old: ClothingItem[] | undefined) => old?.filter((i) => i.id !== id)
      );
      return { prev };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(["clothing_items"], ctx.prev);
      }
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["clothing_items"] }),
  });
}

export function useToggleFavorite() {
  return useMutation({
    mutationFn: async ({
      id,
      isFavorite,
    }: {
      id: string;
      isFavorite: boolean;
    }) => {
      const { error } = await supabase
        .from("clothing_items")
        .update({ is_favorite: isFavorite })
        .eq("id", id);
      if (error) throw error;
    },
    onMutate: async ({ id, isFavorite }) => {
      await queryClient.cancelQueries({ queryKey: ["clothing_items"] });
      queryClient.setQueriesData(
        { queryKey: ["clothing_items"] },
        (old: ClothingItem[] | undefined) =>
          old?.map((i) => (i.id === id ? { ...i, is_favorite: isFavorite } : i))
      );
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["clothing_items"] }),
  });
}
