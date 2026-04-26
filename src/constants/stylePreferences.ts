export const STYLE_PREFERENCE_OPTIONS = [
  { id: "casual", label: "Casual", description: "Relaxed everyday looks", emoji: "😌" },
  { id: "formal", label: "Formal", description: "Polished and professional", emoji: "👔" },
  { id: "sporty", label: "Sporty", description: "Athletic and active", emoji: "🏃" },
  { id: "bohemian", label: "Bohemian", description: "Free-spirited and artistic", emoji: "🌺" },
  { id: "minimalist", label: "Minimalist", description: "Clean lines, neutral tones", emoji: "⚪" },
  { id: "streetwear", label: "Streetwear", description: "Urban and trend-forward", emoji: "🔥" },
  { id: "vintage", label: "Vintage", description: "Retro and classic styles", emoji: "📻" },
  { id: "preppy", label: "Preppy", description: "Classic and collegiate", emoji: "⚓" },
] as const;

export type StylePreferenceId = typeof STYLE_PREFERENCE_OPTIONS[number]["id"];

export const SIZE_OPTIONS = {
  top: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
  bottom: ["28", "29", "30", "31", "32", "33", "34", "36", "38", "40", "XS", "S", "M", "L", "XL", "XXL"],
  shoes: ["5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12", "13"],
  dress: ["XS", "S", "M", "L", "XL", "XXL", "0", "2", "4", "6", "8", "10", "12", "14"],
  outerwear: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
};

export const CARE_INSTRUCTION_OPTIONS = [
  "Machine Wash Cold",
  "Machine Wash Warm",
  "Hand Wash Only",
  "Dry Clean Only",
  "Tumble Dry Low",
  "Tumble Dry Medium",
  "Hang to Dry",
  "Lay Flat to Dry",
  "Do Not Bleach",
  "Iron Low Heat",
  "Do Not Iron",
  "Do Not Tumble Dry",
];
