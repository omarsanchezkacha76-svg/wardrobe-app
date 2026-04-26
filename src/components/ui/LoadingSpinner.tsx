import { View, ActivityIndicator, Text, StyleSheet } from "react-native";
import { C, FONT } from "@/constants/design";

interface LoadingSpinnerProps {
  message?: string;
  fullScreen?: boolean;
}

export function LoadingSpinner({ message, fullScreen = false }: LoadingSpinnerProps) {
  return (
    <View style={[s.wrap, fullScreen && s.fullScreen]}>
      <ActivityIndicator size="small" color={C.ink} />
      {message ? (
        <Text style={s.msg}>{message}</Text>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
  },
  fullScreen: {
    flex: 1,
    backgroundColor: C.bg,
  },
  msg: {
    fontFamily: FONT.sans,
    fontSize: 11,
    letterSpacing: 1.4,
    color: C.sub,
    marginTop: 16,
    textTransform: "uppercase",
  },
});
