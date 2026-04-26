export const CLOTHING_CATEGORIES = [
  { id: "tops", label: "Tops", emoji: "👕" },
  { id: "bottoms", label: "Bottoms", emoji: "👖" },
  { id: "shoes", label: "Shoes", emoji: "👟" },
  { id: "outerwear", label: "Outerwear", emoji: "🧥" },
  { id: "dresses", label: "Dresses", emoji: "👗" },
  { id: "accessories", label: "Accessories", emoji: "👜" },
  { id: "activewear", label: "Activewear", emoji: "🏃" },
  { id: "underwear", label: "Underwear", emoji: "🩲" },
] as const;

export type CategoryId = typeof CLOTHING_CATEGORIES[number]["id"];
