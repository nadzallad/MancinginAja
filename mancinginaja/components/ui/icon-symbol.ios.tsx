import {
  SymbolView,
  SymbolViewProps,
  SymbolWeight,
} from "expo-symbols";
import { StyleProp, ViewStyle } from "react-native";

/**
 * iOS-only IconSymbol
 * Uses native SF Symbols via expo-symbols
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight = "regular",
}: {
  name: SymbolViewProps["name"];
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
  weight?: SymbolWeight;
}) {
  return (
    <SymbolView
      name={name}
      weight={weight}
      tintColor={color}
      resizeMode="scaleAspectFit"
      style={[
        {
          width: size,
          height: size,
        },
        style,
      ]}
    />
  );
}