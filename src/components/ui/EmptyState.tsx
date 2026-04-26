import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { C, FONT } from "@/constants/design";

interface EmptyStateProps {
  /** @deprecated Pass icon prop instead — no emojis in this design system */
  emoji?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Optional SVG icon node rendered above the title */
  icon?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <View style={s.wrap}>
      {icon ? (
        <View style={s.iconWrap}>{icon}</View>
      ) : (
        /* Minimal wordmark placeholder when no icon provided */
        <View style={s.wordmarkWrap}>
          <Text style={s.wordmark}>—</Text>
        </View>
      )}

      <Text style={s.title}>{title}</Text>
      <Text style={s.desc}>{description}</Text>

      {actionLabel && onAction ? (
        <TouchableOpacity onPress={onAction} style={s.btn} activeOpacity={0.75}>
          <Text style={s.btnLabel}>{actionLabel.toUpperCase()}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    paddingVertical: 64,
  },
  iconWrap: {
    marginBottom: 28,
    opacity: 0.25,
  },
  wordmarkWrap: {
    marginBottom: 28,
  },
  wordmark: {
    fontFamily: FONT.serif,
    fontSize: 32,
    color: C.line,
  },
  title: {
    fontFamily: FONT.serif,
    fontStyle: "italic",
    fontSize: 22,
    color: C.ink,
    textAlign: "center",
    marginBottom: 10,
    letterSpacing: -0.2,
  },
  desc: {
    fontFamily: FONT.sans,
    fontSize: 13,
    color: C.sub,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 36,
  },
  btn: {
    borderWidth: 1,
    borderColor: C.ink,
    paddingVertical: 14,
    paddingHorizontal: 32,
  },
  btnLabel: {
    fontFamily: FONT.sans,
    fontSize: 10,
    letterSpacing: 1.8,
    color: C.ink,
  },
});
