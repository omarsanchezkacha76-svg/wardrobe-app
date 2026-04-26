import { create } from "zustand";
import type { ClothingCategory } from "@/types/wardrobe.types";

type SlotKey = "top" | "bottom" | "shoes" | "outerwear" | "accessory";

interface OutfitBuilderState {
  slots: Record<SlotKey, string | null>;
  outfitName: string;
  selectedOccasions: string[];
  editingOutfitId: string | null;
  setSlot: (slot: SlotKey, itemId: string | null) => void;
  clearSlot: (slot: SlotKey) => void;
  setOutfitName: (name: string) => void;
  toggleOccasion: (occasion: string) => void;
  setEditingOutfit: (id: string | null) => void;
  loadSlots: (slots: Record<SlotKey, string | null>) => void;
  clearAll: () => void;
}

const emptySlots: Record<SlotKey, string | null> = {
  top: null,
  bottom: null,
  shoes: null,
  outerwear: null,
  accessory: null,
};

export const categoryToSlot = (category: ClothingCategory): SlotKey | null => {
  const map: Partial<Record<ClothingCategory, SlotKey>> = {
    tops: "top",
    dresses: "top",
    activewear: "top",
    bottoms: "bottom",
    shoes: "shoes",
    outerwear: "outerwear",
    accessories: "accessory",
  };
  return map[category] ?? null;
};

export const useOutfitBuilderStore = create<OutfitBuilderState>((set) => ({
  slots: { ...emptySlots },
  outfitName: "",
  selectedOccasions: [],
  editingOutfitId: null,
  setSlot: (slot, itemId) =>
    set((state) => ({ slots: { ...state.slots, [slot]: itemId } })),
  clearSlot: (slot) =>
    set((state) => ({ slots: { ...state.slots, [slot]: null } })),
  setOutfitName: (name) => set({ outfitName: name }),
  toggleOccasion: (occasion) =>
    set((state) => ({
      selectedOccasions: state.selectedOccasions.includes(occasion)
        ? state.selectedOccasions.filter((o) => o !== occasion)
        : [...state.selectedOccasions, occasion],
    })),
  setEditingOutfit: (id) => set({ editingOutfitId: id }),
  loadSlots: (slots) => set({ slots }),
  clearAll: () =>
    set({ slots: { ...emptySlots }, outfitName: "", selectedOccasions: [], editingOutfitId: null }),
}));
