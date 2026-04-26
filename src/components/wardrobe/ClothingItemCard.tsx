import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { Image } from "expo-image";
import type { ClothingItem } from "@/types/wardrobe.types";
import { C, FONT } from "@/constants/design";

interface ClothingItemCardProps {
  item: ClothingItem;
  onPress: () => void;
  onLongPress?: () => void;
  size?: "sm" | "md";
}

export function ClothingItemCard({
  item,
  onPress,
  onLongPress,
  size = "md",
}: ClothingItemCardProps) {
  const isSmall = size === "sm";

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.85}
      style={s.root}
    >
      {/* Photo — straight corners, 3:4 */}
      <View style={[s.imageWrap, isSmall && s.imageWrapSm]}>
        {item.image_url ? (
          <Image
            source={{ uri: item.thumbnail_url ?? item.image_url }}
            style={s.image}
            contentFit="cover"
            transition={150}
          />
        ) : (
          /* Fabric-texture placeholder — no emoji */
          <View style={s.placeholder}>
            <View style={s.placeholderInner} />
          </View>
        )}

        {/* Favorite dot — minimal, top-right */}
        {item.is_favorite ? (
          <View style={s.favDot} />
        ) : null}
      </View>

      {/* Labels */}
      <View style={s.meta}>
        <Text style={[s.name, isSmall && s.nameSm]} numberOfLines={1}>
          {item.brand ?? item.type}
        </Text>
        {!isSmall ? (
          <Text style={s.sub} numberOfLines={1}>
            {item.type}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
  },
  imageWrap: {
    aspectRatio: 3 / 4,
    backgroundColor: "#EEEBE6",
    overflow: "hidden",
    position: "relative",
  },
  imageWrapSm: {
    aspectRatio: 1,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    flex: 1,
    backgroundColor: "#EEEBE6",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderInner: {
    width: "40%",
    height: "55%",
    borderWidth: 0.5,
    borderColor: "rgba(0,0,0,0.15)",
  },
  favDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#0D0D0D",
  },
  meta: {
    marginTop: 10,
  },
  name: {
    fontFamily: FONT.sans,
    fontSize: 12,
    color: "#0D0D0D",
    lineHeight: 17,
  },
  nameSm: {
    fontSize: 11,
  },
  sub: {
    fontFamily: FONT.sans,
    fontSize: 11,
    color: "#999999",
    marginTop: 2,
  },
});
