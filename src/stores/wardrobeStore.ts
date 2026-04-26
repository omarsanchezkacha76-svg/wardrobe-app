import { create } from "zustand";
import type { WardrobeFilters } from "@/types/wardrobe.types";
import type { LabelScanResult } from "@/types/ai.types";

interface WardrobeState {
  activeFilters: WardrobeFilters;
  pendingScanResult: LabelScanResult | null;
  setFilters: (filters: Partial<WardrobeFilters>) => void;
  clearFilters: () => void;
  setPendingScanResult: (result: LabelScanResult | null) => void;
}

export const useWardrobeStore = create<WardrobeState>((set) => ({
  activeFilters: {},
  pendingScanResult: null,
  setFilters: (filters) =>
    set((state) => ({ activeFilters: { ...state.activeFilters, ...filters } })),
  clearFilters: () => set({ activeFilters: {} }),
  setPendingScanResult: (result) => set({ pendingScanResult: result }),
}));
