export const OCCASION_OPTIONS = [
  { id: "casual", label: "Casual", emoji: "😊" },
  { id: "work", label: "Work", emoji: "💼" },
  { id: "formal", label: "Formal", emoji: "🎩" },
  { id: "date night", label: "Date Night", emoji: "💕" },
  { id: "outdoor", label: "Outdoor", emoji: "🏕️" },
  { id: "gym", label: "Gym", emoji: "💪" },
  { id: "travel", label: "Travel", emoji: "✈️" },
  { id: "party", label: "Party", emoji: "🎉" },
  { id: "beach", label: "Beach", emoji: "🏖️" },
  { id: "brunch", label: "Brunch", emoji: "🥂" },
] as const;

export type OccasionId = typeof OCCASION_OPTIONS[number]["id"];
