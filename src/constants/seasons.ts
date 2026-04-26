export const SEASON_OPTIONS = [
  { id: "all", label: "All Seasons", emoji: "🌈" },
  { id: "spring", label: "Spring", emoji: "🌸" },
  { id: "summer", label: "Summer", emoji: "☀️" },
  { id: "fall", label: "Fall", emoji: "🍂" },
  { id: "winter", label: "Winter", emoji: "❄️" },
] as const;

export type SeasonId = typeof SEASON_OPTIONS[number]["id"];
