import { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  PanResponder,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { C, FONT } from "@/constants/design";

function ArrowLeftIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M15 5l-8 7 8 7" />
    </Svg>
  );
}

// Simple SVG silhouette path — blouse shape from the design
const BLOUSE_PATH = "M32 42 L27 30 L42 22 Q50 32 58 22 L73 30 L68 42 L66 44 L66 108 L34 108 L34 44 Z";

function SilhouetteLayer({ opacity }: { opacity: number; translateZ?: number }) {
  return (
    <Svg
      viewBox="0 0 100 133"
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity }}
    >
      <Path
        d={BLOUSE_PATH}
        fill="none"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth={0.6}
      />
    </Svg>
  );
}

const ANGLE_LABELS = ["FRONTAL", "LATERAL", "TRASERO"];

export default function ThreeDScreen() {
  const router = useRouter();
  const { name } = useLocalSearchParams<{ name?: string }>();
  const itemName = name ?? "Prenda";

  const [angle, setAngle] = useState(0);
  const rotY = useRef(new Animated.Value(0)).current;
  const lastRotY = useRef(0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        lastRotY.current = (rotY as any)._value ?? 0;
      },
      onPanResponderMove: (_, gestureState) => {
        rotY.setValue(lastRotY.current + gestureState.dx * 0.5);
      },
      onPanResponderRelease: (_, gestureState) => {
        lastRotY.current = lastRotY.current + gestureState.dx * 0.5;
      },
    })
  ).current;

  const baseAngle = angle === 1 ? 90 : angle === 2 ? 180 : 0;

  return (
    <View style={{ flex: 1, backgroundColor: C.dark }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Header */}
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 22,
          paddingTop: 10,
          paddingBottom: 14,
        }}>
          <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
            <ArrowLeftIcon />
          </TouchableOpacity>
          <Text style={{
            fontFamily: FONT.serif,
            fontStyle: "italic",
            fontSize: 16,
            color: "#fff",
          }}>
            {itemName}
          </Text>
          <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
            <Text style={{
              fontFamily: FONT.sans,
              fontSize: 10.5,
              letterSpacing: 2.2,
              color: "#fff",
            }}>
              GUARDAR
            </Text>
          </TouchableOpacity>
        </View>

        {/* 3D Stage */}
        <View
          {...panResponder.panHandlers}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          {/* Floating shadow */}
          <View style={{
            position: "absolute",
            bottom: "18%",
            width: 180,
            height: 14,
            borderRadius: 90,
            backgroundColor: "rgba(0,0,0,0.4)",
          }} />

          {/* Silhouette layers — depth illusion */}
          <Animated.View style={{
            width: 180,
            height: 240,
            transform: [
              { perspective: 900 },
              {
                rotateY: rotY.interpolate({
                  inputRange: [-360, 360],
                  outputRange: [`${-360 + baseAngle}deg`, `${360 + baseAngle}deg`],
                }),
              },
              { rotateX: "-6deg" },
            ],
            position: "relative",
          }}>
            {[0, 1, 2, 3, 4].map((z) => (
              <SilhouetteLayer
                key={z}
                opacity={0.85 - Math.abs(z - 2) * 0.15}
                translateZ={(z - 2) * 6}
              />
            ))}
          </Animated.View>

          {/* Drag hint */}
          <Text style={{
            position: "absolute",
            bottom: "22%",
            fontFamily: FONT.sans,
            fontSize: 10,
            letterSpacing: 2.6,
            color: "rgba(255,255,255,0.35)",
            fontWeight: "300",
          }}>
            ARRASTRA PARA ROTAR
          </Text>
        </View>

        {/* Angle thumbnails */}
        <View style={{
          flexDirection: "row",
          justifyContent: "center",
          gap: 12,
          paddingBottom: 24,
        }}>
          {ANGLE_LABELS.map((lbl, i) => {
            const active = i === angle;
            return (
              <TouchableOpacity
                key={lbl}
                onPress={() => { setAngle(i); lastRotY.current = 0; rotY.setValue(0); }}
                style={{
                  borderWidth: 1,
                  borderColor: active ? "#fff" : "rgba(255,255,255,0.18)",
                  width: 72,
                  height: 86,
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingTop: 8,
                  paddingBottom: 8,
                }}
              >
                <Svg viewBox="0 0 100 133" width={40} height={54}>
                  <Path
                    d={BLOUSE_PATH}
                    fill="none"
                    stroke={active ? "#fff" : "rgba(255,255,255,0.35)"}
                    strokeWidth={0.8}
                  />
                </Svg>
                <Text style={{
                  fontFamily: FONT.sans,
                  fontSize: 8.5,
                  letterSpacing: 2.2,
                  color: active ? "#fff" : "rgba(255,255,255,0.5)",
                }}>
                  {lbl}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </SafeAreaView>
    </View>
  );
}
