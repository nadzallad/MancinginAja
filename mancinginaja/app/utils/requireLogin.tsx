import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import { router } from "expo-router";

export async function requireLogin(): Promise<boolean> {
  const token = await AsyncStorage.getItem("token");

  if (!token) {
    Alert.alert(
      "Belum Login",
      "Silakan login terlebih dahulu untuk melanjutkan",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Login",
          onPress: () => router.push("/(tabs)"),
        },
      ]
    );
    return false;
  }

  return true;
}
