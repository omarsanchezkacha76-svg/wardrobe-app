import { Tabs } from "expo-router";
import { Platform } from "react-native";
import Svg, { Path, Circle, Rect } from "react-native-svg";
import { C, FONT } from "@/constants/design";

function InspirationIcon({ active }: { active: boolean }) {
  const c = active ? "#000" : "#999";
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 2a7 7 0 0 1 7 7c0 2.5-1.3 4.7-3.3 6L15 18H9l-.7-3C6.3 13.7 5 11.5 5 9a7 7 0 0 1 7-7z" />
      <Path d="M9 21h6" />
    </Svg>
  );
}

function ClosetIcon({ active }: { active: boolean }) {
  const c = active ? "#000" : "#999";
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M4 7h16v13H4z" />
      <Path d="M4 7l8-4 8 4" />
      <Path d="M12 11v5" />
    </Svg>
  );
}

function OutfitsIcon({ active }: { active: boolean }) {
  const c = active ? "#000" : "#999";
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Rect x={3} y={4} width={8} height={7} />
      <Rect x={13} y={4} width={8} height={7} />
      <Rect x={3} y={13} width={8} height={7} />
      <Rect x={13} y={13} width={8} height={7} />
    </Svg>
  );
}

function ProfileIcon({ active }: { active: boolean }) {
  const c = active ? "#000" : "#999";
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx={12} cy={8} r={4} />
      <Path d="M4 21c1.5-4.5 5-6 8-6s6.5 1.5 8 6" />
    </Svg>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: C.bg,
          borderTopWidth: 1,
          borderTopColor: C.line,
          height: Platform.OS === "ios" ? 85 : 65,
          paddingBottom: Platform.OS === "ios" ? 28 : 10,
          paddingTop: 10,
        },
        tabBarActiveTintColor: C.ink,
        tabBarInactiveTintColor: C.sub,
        tabBarLabelStyle: {
          fontSize: 9,
          fontFamily: FONT.sans,
          letterSpacing: 1.8,
          fontWeight: "400",
          textTransform: "uppercase",
        },
      }}
    >
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen
        name="inspiracion"
        options={{
          title: "Inspo",
          tabBarIcon: ({ focused }) => <InspirationIcon active={focused} />,
        }}
      />
      <Tabs.Screen
        name="wardrobe"
        options={{
          title: "Armario",
          tabBarIcon: ({ focused }) => <ClosetIcon active={focused} />,
        }}
      />
      <Tabs.Screen
        name="outfits"
        options={{
          title: "Outfits",
          tabBarIcon: ({ focused }) => <OutfitsIcon active={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
          tabBarIcon: ({ focused }) => <ProfileIcon active={focused} />,
        }}
      />
      {/* Estilista hidden from tab bar — accessible via Outfits → Generar outfit con IA */}
      <Tabs.Screen name="suggestions" options={{ href: null }} />
    </Tabs>
  );
}
