import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  type TextInputProps,
} from "react-native";
import { C, FONT } from "@/constants/design";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  rightElement?: React.ReactNode;
}

export function Input({
  label,
  error,
  rightElement,
  style,
  ...props
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View>
      {label ? (
        <Text style={s.label}>{label}</Text>
      ) : null}

      {/* Editorial: bottom border only, no box */}
      <View
        style={[
          s.row,
          isFocused && s.rowFocused,
          !!error && s.rowError,
        ]}
      >
        <TextInput
          style={[s.input, style]}
          placeholderTextColor={C.sub}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {rightElement}
      </View>

      {error ? (
        <Text style={s.error}>{error}</Text>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  label: {
    fontFamily: FONT.sans,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    color: C.sub,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: C.line,
    paddingBottom: 12,
  },
  rowFocused: {
    borderBottomColor: C.ink,
  },
  rowError: {
    borderBottomColor: "#000",
  },
  input: {
    flex: 1,
    fontFamily: FONT.sans,
    fontSize: 15,
    color: C.ink,
    padding: 0,
  },
  error: {
    fontFamily: FONT.sans,
    fontSize: 11,
    color: C.ink,
    marginTop: 6,
    letterSpacing: 0.3,
  },
});
