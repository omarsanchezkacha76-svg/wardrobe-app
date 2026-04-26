import { Link, Stack } from "expo-router";
import { View, Text } from "react-native";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <View className="flex-1 items-center justify-center p-5 bg-white">
        <Text className="text-2xl font-bold text-gray-800 mb-2">
          Page Not Found
        </Text>
        <Text className="text-gray-500 mb-8 text-center">
          The screen you're looking for doesn't exist.
        </Text>
        <Link href="/(tabs)" className="text-brand-500 text-base font-semibold">
          Go to Home
        </Link>
      </View>
    </>
  );
}
