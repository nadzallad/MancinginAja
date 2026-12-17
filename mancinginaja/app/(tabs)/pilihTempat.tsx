import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { requireLogin } from "../utils/requireLogin";
import { Platform } from "react-native";
import MapView, { Marker } from "react-native-maps";

const BASE_URL =
  Platform.OS === "web"
    ? "http://localhost:3000"
    : "http://10.0.2.2:3000";


interface Pemancingan {
  id_pemancingan: number;
  nama_pemancingan: string;
  lokasi: string;
  harga_per_jam: number;
  rating: number;
  image: string;
  latitude: number;
  longitude: number;
}

interface Keranjang {
  pemancingan: Pemancingan;
  jam: number;
  alat: any[];
}

export default function PilihTempat() {
  const [search, setSearch] = useState("");
  const [daftarTempat, setDaftarTempat] = useState<Pemancingan[]>([]);
  const [keranjang, setKeranjang] = useState<Keranjang | null>(null);

  /* ================= LOAD TEMPAT DAN KERANJANG ================= */
useFocusEffect(
  useCallback(() => {
    let active = true;

    const loadTempat = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/tempat`);

        if (!res.ok) {
          throw new Error(`HTTP Error: ${res.status}`);
        }

        const data = await res.json();

        console.log("DATA TEMPAT:", data);

        if (!Array.isArray(data)) {
          throw new Error("Data tempat bukan array");
        }

        const formatted = data.map((item: any) => ({
          ...item,
          nama_pemancingan: item.nama_pemancingan || "",
          harga_per_jam: Number(item.harga_per_jam),
          image: item.image?.startsWith("http")
            ? item.image
            : `${BASE_URL}/uploads/${item.image}`,
        }));

        if (active) {
          setDaftarTempat(formatted);
        }

        console.log("JUMLAH TEMPAT:", formatted.length);

      } catch (error) {
        console.error("ERROR LOAD TEMPAT:", error);
      }
    };

    const loadKeranjang = async () => {
      try {
        const data = await AsyncStorage.getItem("keranjang");

        if (active) {
          setKeranjang(data ? JSON.parse(data) : null);
        }

      } catch (error) {
        console.error("ERROR KERANJANG:", error);

        if (active) {
          setKeranjang(null);
        }
      }
    };

    loadTempat();
    loadKeranjang();

    return () => {
      active = false;
    };
  }, [])
);

  /* ================= FILTER ================= */
  const filteredTempat = useMemo(() => {
    return daftarTempat.filter((t) =>
      t.nama_pemancingan.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, daftarTempat]);

  /* ================= PESAN TEMPAT ================= */
  const pesanTempat = async (tempat: Pemancingan) => {
    const ok = await requireLogin();
    if (!ok) return;

    const keranjangBaru: Keranjang = {
      pemancingan: tempat,
      jam: 1,
      alat: [],
    };

    await AsyncStorage.setItem("keranjang", JSON.stringify(keranjangBaru));
    setKeranjang(keranjangBaru);
  };

  const handleCheckout = async () => {
  const ok = await requireLogin();
  if (!ok) return;

  router.push("/formPemesanan");
};

  /* ================= UPDATE JAM ================= */
  const updateJam = async (delta: number) => {
    if (!keranjang) return;

    const newJam = keranjang.jam + delta;

    if (newJam <= 0) {
      setKeranjang(null);
      await AsyncStorage.removeItem("keranjang");
      return;
    }

    const updated: Keranjang = {
      ...keranjang,
      jam: newJam,
    };

    setKeranjang(updated);
    await AsyncStorage.setItem("keranjang", JSON.stringify(updated));
  };

  const totalHarga =
    keranjang ? keranjang.jam * keranjang.pemancingan.harga_per_jam : 0;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: keranjang ? 240 : 16 }}
      >
        <Text style={styles.title}>Pilih Tempat Pemancingan</Text>

        <TextInput
          style={styles.search}
          placeholder="Cari tempat..."
          placeholderTextColor="#aaa"
          value={search}
          onChangeText={setSearch}
        />

        {filteredTempat.map((t) => (
          <View key={t.id_pemancingan} style={styles.card}>
            <Image source={{ uri: t.image }} style={styles.image} />

            <View style={styles.info}>
              <Text style={styles.name}>{t.nama_pemancingan}</Text>
              <Text style={styles.text}>{t.lokasi}</Text>
              <Text style={styles.text}>
                Rp {t.harga_per_jam.toLocaleString("id-ID")} / jam
              </Text>

              <TouchableOpacity
                style={styles.button}
                onPress={() => pesanTempat(t)}
              >
                <Text style={styles.buttonText}>Pesan</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* ================= FLOATING CART ================= */}
      {keranjang && (
        <View style={styles.cartFloating}>
          <Text style={styles.cartTitle}>
            {keranjang.pemancingan.nama_pemancingan}
          </Text>

          <View style={styles.jamRow}>
            <TouchableOpacity
              style={styles.jamBtn}
              onPress={() => updateJam(-1)}
            >
              <Text style={styles.jamText}>−</Text>
            </TouchableOpacity>

            <Text style={styles.jamValue}>{keranjang.jam} jam</Text>

            <TouchableOpacity
              style={styles.jamBtn}
              onPress={() => updateJam(1)}
            >
              <Text style={styles.jamText}>+</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.total}>
            Rp {totalHarga.toLocaleString("id-ID")}
          </Text>

          <View style={{ flexDirection: "row", marginTop: 8 }}>
            <TouchableOpacity
              style={[styles.button, { flex: 1, marginRight: 8 }]}
              onPress={() => router.push("/sewaAlat")}
            >
              <Text style={styles.buttonText}>Pilih Alat</Text>
            </TouchableOpacity>
<TouchableOpacity
  style={[styles.button, { flex: 1, backgroundColor: "#315559" }]}
  onPress={handleCheckout}
>
  <Text style={styles.buttonText}>Checkout</Text>
</TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

/* ================= STYLE ================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#e8eaf6",
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 12,
    textAlign: "center",
  },
  search: {
    backgroundColor: "#FFFFFF",
    borderRadius: 50,
    padding: 12,
    color: "#1A1A1A",
    marginBottom: 16,
    elevation: 2,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 2,
  },
  image: {
    width: "100%",
    height: 160,
  },
  info: {
    padding: 14,
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A1A",
  },
  text: {
    color: "#666",
    marginTop: 4,
    fontSize: 14,
  },
  button: {
    backgroundColor: "#283593",
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
  cartFloating: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#283593",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.50,
    shadowRadius: 6,
  },
  cartTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1A1A1A",
    textAlign: "center",
  },
  jamRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 12,
  },
  jamBtn: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#1A1A1A",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  jamText: {
    color: "#1A1A1A",
    fontSize: 18,
    fontWeight: "700",
  },
  jamValue: {
    color: "#1A1A1A",
    marginHorizontal: 20,
    fontSize: 14,
    fontWeight: "600",
  },
  total: {
    color: "#1a237e",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "right",
    marginTop: 8,
  },
});