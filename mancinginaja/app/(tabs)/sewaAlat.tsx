import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Platform } from "react-native";

const BASE_URL =
  Platform.OS === "web"
    ? "http://192.168.101.16:3000"
    : "http://10.0.2.2:3000";

/* ================= TYPE ================= */

interface Pemancingan {
  id_pemancingan: number;
  nama_pemancingan: string;
  harga_per_jam: number;
}

interface Alat {
  id_alat: number;
  nama_alat: string;
  harga: number;
  satuan: string;
  stok: number;
  image: string;
  jumlah: number;
}

interface Keranjang {
  pemancingan: Pemancingan;
  jam: number;
  alat: Alat[];
}

/* ================= COMPONENT ================= */

export default function SewaAlat() {
  const [daftarAlat, setDaftarAlat] = useState<Alat[]>([]);
  const [keranjang, setKeranjang] = useState<Keranjang | null>(null);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ================= LOAD KERANJANG ================= */
  const loadKeranjang = async () => {
  setLoading(true);
  setError("");        // ⬅️ INI PENTING

  const data = await AsyncStorage.getItem("keranjang");

  if (!data) {
    setError("Keranjang kosong. Pilih tempat dulu.");
    setLoading(false);
    return;
  }

  const parsed: Keranjang = JSON.parse(data);
  setKeranjang(parsed);

  loadAlat(parsed.pemancingan.id_pemancingan);
};

  /* ================= LOAD ALAT ================= */
  const loadAlat = async (idPemancingan: number) => {
    try {
      const res = await fetch(`${BASE_URL}/api/alat/${idPemancingan}`);
      const json = await res.json();

      setDaftarAlat(json);
    } catch {
      setError("Gagal memuat alat.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadKeranjang();
    }, [])
  );

  /* ================= FILTER ================= */
  const filteredAlat = useMemo(() => {
    return daftarAlat.filter(
      (a) =>
        a.stok > 0 &&
        a.nama_alat.toLowerCase().includes(search.toLowerCase())
    );
  }, [daftarAlat, search]);

  /* ================= JAM TEMPAT ================= */
  const tambahJam = async () => {
    if (!keranjang) return;

    const updated = { ...keranjang, jam: keranjang.jam + 1 };
    setKeranjang(updated);
    await AsyncStorage.setItem("keranjang", JSON.stringify(updated));
  };

  const kurangJam = async () => {
    if (!keranjang) return;

    const newJam = keranjang.jam - 1;

    // 👉 JIKA JAM HABIS → HAPUS & BALIK KE PILIH TEMPAT
    if (newJam <= 0) {
      await AsyncStorage.removeItem("keranjang");
      setKeranjang(null);

      router.replace("../(tabs)/pilihTempat"); // ⬅️ AUTO BALIK
      return;
    }

    const updated = { ...keranjang, jam: newJam };
    setKeranjang(updated);
    await AsyncStorage.setItem("keranjang", JSON.stringify(updated));
  };

  /* ================= ALAT ================= */
  const tambahAlat = async (alat: Alat) => {
    if (!keranjang || alat.stok <= 0) return;

    const existing = keranjang.alat.find(
      (a) => a.id_alat === alat.id_alat
    );

    let updatedAlat: Alat[];

    if (existing) {
      updatedAlat = keranjang.alat.map((a) =>
        a.id_alat === alat.id_alat
          ? { ...a, jumlah: a.jumlah + 1 }
          : a
      );
    } else {
      updatedAlat = [...keranjang.alat, { ...alat, jumlah: 1 }];
    }

    const updatedKeranjang = { ...keranjang, alat: updatedAlat };

    setKeranjang(updatedKeranjang);
    await AsyncStorage.setItem(
      "keranjang",
      JSON.stringify(updatedKeranjang)
    );

    setDaftarAlat((prev) =>
      prev.map((a) =>
        a.id_alat === alat.id_alat
          ? { ...a, stok: a.stok - 1 }
          : a
      )
    );
  };

  const kurangAlat = async (alat: Alat) => {
    if (!keranjang) return;

    const target = keranjang.alat.find(
      (a) => a.id_alat === alat.id_alat
    );
    if (!target) return;

    let updatedAlat: Alat[];

    if (target.jumlah <= 1) {
      updatedAlat = keranjang.alat.filter(
        (a) => a.id_alat !== alat.id_alat
      );
    } else {
      updatedAlat = keranjang.alat.map((a) =>
        a.id_alat === alat.id_alat
          ? { ...a, jumlah: a.jumlah - 1 }
          : a
      );
    }

    const updatedKeranjang = { ...keranjang, alat: updatedAlat };

    setKeranjang(updatedKeranjang);
    await AsyncStorage.setItem(
      "keranjang",
      JSON.stringify(updatedKeranjang)
    );

    setDaftarAlat((prev) =>
      prev.map((a) =>
        a.id_alat === alat.id_alat
          ? { ...a, stok: a.stok + 1 }
          : a
      )
    );
  };

  /* ================= TOTAL ================= */
  const totalAlat = keranjang
    ? keranjang.alat.reduce(
        (sum, a) => sum + a.harga * a.jumlah,
        0
      )
    : 0;

  const totalTempat = keranjang
    ? keranjang.jam * keranjang.pemancingan.harga_per_jam
    : 0;

  const totalHarga = totalTempat + totalAlat;

  /* ================= UI ================= */

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
          style={styles.container}
          contentContainerStyle={{ paddingBottom: keranjang ? 240 : 16 }}
        >
        <Text style={styles.title}>Pilih Alat</Text>

        <TextInput
          placeholder="Cari alat..."
          value={search}
          onChangeText={setSearch}
          style={styles.search}
        />

        {filteredAlat.map((a) => (
          <View key={a.id_alat} style={styles.card}>
            <Image
              source={{ uri: `${BASE_URL}/uploads/${a.image}` }}
              style={styles.image}
            />
            <Text style={styles.nama}>{a.nama_alat}</Text>
            <Text>Rp {a.harga.toLocaleString("id-ID")} / {a.satuan} </Text>
            <Text>Stok: {a.stok}</Text> 

            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => tambahAlat(a)}
            >
              <Text style={{ color: "#fff", fontSize: 18 }}>+</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {keranjang && (
      <View style={styles.cartFloating}>
        {/* TEMPAT */}
        <View style={styles.cartRow}>
          <Text style={styles.cartItem}>
            {keranjang.pemancingan.nama_pemancingan}
          </Text>
          <View style={styles.qtyRow}>
            <TouchableOpacity style={styles.qtyBtn} onPress={kurangJam}>
              <Text style={styles.qtyText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{keranjang.jam} jam</Text>
            <TouchableOpacity style={styles.qtyBtn} onPress={tambahJam}>
              <Text style={styles.qtyText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ALAT */}
        {keranjang.alat.map((a) => (
          <View key={a.id_alat} style={styles.cartRow}>
            <Text style={styles.cartItem}>{a.nama_alat}</Text>
            <View style={styles.qtyRow}>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => kurangAlat(a)}>
                <Text style={styles.qtyText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{a.jumlah}</Text>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => tambahAlat(a)}>
                <Text style={styles.qtyText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <Text style={styles.total}>
          Total: Rp {totalHarga.toLocaleString("id-ID")}
        </Text>

        {/* CHECKOUT FULL */}
        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={() => router.push("/formPemesanan")}
        >
          <Text style={styles.checkoutText}>Checkout</Text>
        </TouchableOpacity>
      </View>
    )}
    </View>
  );
}

/* ================= STYLE ================= */

const styles = StyleSheet.create({
  /* ================= PAGE ================= */
  container: {
    flex: 1,
    backgroundColor: "#e8eaf6",
    padding: 16,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },

  /* ================= CARD ================= */
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    padding: 12,
  },

  image: {
    width: "100%",
    height: 140,
    borderRadius: 8,
    marginBottom: 8,
  },

  nama: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A1A",
  },

  addBtn: {
    backgroundColor: "#283593",
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    alignSelf: "flex-end",
  },

  /* ================= FLOATING CART ================= */
  cartFloating: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: "#F9FAFB",
    padding: 12,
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
    marginBottom: 8,
  },

  cartRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 6,
  },

  cartItem: {
    color: "#1A1A1A",alignItems: "center",
    fontSize: 14,
    fontWeight: "500",
  },

  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  qtyBtn: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#1A1A1A",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  qtyText: {
    color: "#1A1A1A",
    fontSize: 16,
    fontWeight: "700",
  },

  qtyValue: {
    color: "#1A1A1A",
    marginHorizontal: 12,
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

  checkoutBtn: {
    flex: 1,
    backgroundColor: "#315559",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },

  checkoutText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },

});