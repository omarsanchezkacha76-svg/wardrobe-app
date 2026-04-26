export type ClothingCategory =
  | "tops"
  | "bottoms"
  | "shoes"
  | "outerwear"
  | "accessories"
  | "dresses"
  | "activewear"
  | "underwear";

export type Season = "spring" | "summer" | "fall" | "winter" | "all";

export interface ClothingItem {
  id: string;
  user_id: string;
  image_url: string | null;
  thumbnail_url: string | null;
  brand: string | null;
  type: string;
  category: ClothingCategory;
  color: string[];
  season: Season[];
  material: string | null;
  size: string | null;
  care_instructions: string[];
  tags: string[];
  affiliate_url: string | null;
  purchase_url: string | null;
  purchase_price: number | null;
  notes: string | null;
  is_favorite: boolean;
  wear_count: number;
  last_worn_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Outfit {
  id: string;
  user_id: string;
  name: string;
  occasion: string[];
  preview_image_url: string | null;
  notes: string | null;
  is_ai_generated: boolean;
  ai_prompt: string | null;
  wear_count: number;
  last_worn_at: string | null;
  created_at: string;
  updated_at: string;
  items?: ClothingItem[];
}

export interface OutfitItem {
  outfit_id: string;
  clothing_item_id: string;
  position: number;
}

export interface WardrobeFilters {
  category?: ClothingCategory | null;
  colors?: string[];
  seasons?: Season[];
  search?: string;
  isFavorite?: boolean;
}
