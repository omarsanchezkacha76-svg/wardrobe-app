import { Stack } from "expo-router";

export default function WardrobeLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="add" options={{ headerShown: false }} />
      <Stack.Screen name="3d" options={{ headerShown: false }} />
      <Stack.Screen
        name="[id]"
        options={{ title: "Item Detail", headerBackTitle: "Wardrobe" }}
      />
      <Stack.Screen
        name="edit/[id]"
        options={{ title: "Edit Item", headerBackTitle: "Back" }}
      />
    </Stack>
  );
}
