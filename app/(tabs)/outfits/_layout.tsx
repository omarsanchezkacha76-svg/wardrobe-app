import { Stack } from "expo-router";

export default function OutfitsLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="builder" options={{ title: "Outfit Builder", headerBackTitle: "Outfits" }} />
      <Stack.Screen name="[id]" options={{ title: "Outfit Detail", headerBackTitle: "Outfits" }} />
    </Stack>
  );
}
