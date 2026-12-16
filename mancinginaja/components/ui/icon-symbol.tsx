// Fallback for using MaterialIcons on Android and web.
// Uses SF Symbols naming as the public API.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import {
  OpaqueColorValue,
  StyleProp,
  TextStyle,
} from "react-native";

type IconMapping = Record<
  SymbolViewProps["name"],
  ComponentProps<typeof MaterialIcons>["name"]
>;

type IconSymbolName = keyof typeof MAPPING;

/**
 * Mapping SF Symbols (iOS-style names)
 * to MaterialIcons (Android & Web)
 *
 * Reference:
 * - Material Icons: https://icons.expo.fyi
 * - SF Symbols: Apple SF Symbols app
 */
const MAPPING = {
  // 🏠 Beranda
  "house.fill": "home",

  // ✈️ Kirim / Navigasi
  "paperplane.fill": "send",

  // ⭐ Ulasan
  "star.fill": "star",

  // 👥 Komunitas
  "person.3.fill": "groups",

  // 🕒 Riwayat
  "clock.fill": "history",

  // 📅 Booking / Reservasi
  "calendar.badge.checkmark": "event-available",

  // 💻 Developer / Code
  "chevron.left.forwardslash.chevron.right": "code",

  // ➡️ Panah
  "chevron.right": "chevron-right",
} as IconMapping;

/**
 * Cross-platform Icon component
 * - iOS: SF Symbols naming
 * - Android/Web: MaterialIcons fallback
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return (
    <MaterialIcons
      name={MAPPING[name]}
      size={size}
      color={color}
      style={style}
    />
  );
}