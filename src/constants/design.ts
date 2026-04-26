import { Platform } from "react-native";

export const C = {
  bg: "#FFFFFF",
  bg2: "#F4F4F2",
  dark: "#0D0D0D",
  ink: "#000000",
  sub: "#999999",
  line: "#E5E5E5",
} as const;

export const FONT = {
  serif: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }),
  sans: Platform.select({ ios: "Helvetica Neue", android: "Roboto", default: "System" }),
} as const;
