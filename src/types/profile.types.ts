export interface Sizes {
  top: string | null;
  bottom: string | null;
  shoes: string | null;
  dress: string | null;
  outerwear: string | null;
}

export type StylePreference =
  | "casual"
  | "formal"
  | "sporty"
  | "bohemian"
  | "minimalist"
  | "streetwear"
  | "vintage"
  | "preppy";

export interface StylePrefs {
  styles: StylePreference[];
  favorite_colors: string[];
  favorite_brands: string[];
  avoid_colors: string[];
  budget_range: [number, number] | null;
}

export interface Profile {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  sizes_json: Sizes;
  style_prefs_json: StylePrefs;
  created_at: string;
  updated_at: string;
}
