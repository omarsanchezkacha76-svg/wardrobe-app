export interface LabelScanResult {
  brand: string | null;
  type: string | null;
  material: string | null;
  size: string | null;
  care_instructions: string[];
  colors: string[];
  category: string | null;
  confidence: number;
  raw_response: string;
  image_url: string | null;
}

export interface OutfitSuggestionItem {
  clothing_item_id: string;
  reason: string;
}

export interface MissingItem {
  type: string;
  description: string;
  search_query: string;
  color_suggestion: string;
  affiliate_links?: AffiliateProduct[];
}

export interface OutfitSuggestion {
  outfit_name: string;
  occasion: string;
  items: OutfitSuggestionItem[];
  missing_items: MissingItem[];
  style_notes: string;
  weather_appropriate?: string;
}

export interface AffiliateProduct {
  title: string;
  asin?: string;
  url: string;
  image_url?: string;
  price?: number;
  source: "amazon" | "manual";
}
