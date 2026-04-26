export const COLOR_OPTIONS = [
  { id: "black", label: "Black", hex: "#000000" },
  { id: "white", label: "White", hex: "#FFFFFF" },
  { id: "gray", label: "Gray", hex: "#9CA3AF" },
  { id: "navy", label: "Navy", hex: "#1E3A5F" },
  { id: "blue", label: "Blue", hex: "#3B82F6" },
  { id: "lightblue", label: "Light Blue", hex: "#93C5FD" },
  { id: "red", label: "Red", hex: "#EF4444" },
  { id: "burgundy", label: "Burgundy", hex: "#7C2D12" },
  { id: "pink", label: "Pink", hex: "#F9A8D4" },
  { id: "hotpink", label: "Hot Pink", hex: "#EC4899" },
  { id: "purple", label: "Purple", hex: "#8B5CF6" },
  { id: "green", label: "Green", hex: "#22C55E" },
  { id: "olive", label: "Olive", hex: "#65A30D" },
  { id: "khaki", label: "Khaki", hex: "#C3B091" },
  { id: "beige", label: "Beige", hex: "#F5F5DC" },
  { id: "brown", label: "Brown", hex: "#92400E" },
  { id: "orange", label: "Orange", hex: "#F97316" },
  { id: "yellow", label: "Yellow", hex: "#EAB308" },
  { id: "gold", label: "Gold", hex: "#D4AF37" },
  { id: "multicolor", label: "Multi", hex: "#E879F9" },
] as const;

export type ColorId = typeof COLOR_OPTIONS[number]["id"];
