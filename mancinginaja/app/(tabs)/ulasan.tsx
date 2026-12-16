import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  TextInput,
  Alert,
} from "react-native";


const API_BASE_URL = Platform.OS === "web" ? "http://localhost:3000" : "http://10.0.2.2:3000";

function notify(title: string, message: string) {
  if (Platform.OS === "web") window.alert(`${title}: ${message}`);
  else Alert.alert(title, message);
}

type Pemancingan = {
  id_pemancingan: number;
  nama_pemancingan: string;
  image?: string;
  harga_per_jam?: number | string;
  lokasi?: string;
  rating?: number;
};

type UlasanType = {
  username: string;
  rating: number;
  comment: string;
};

export default function Ulasan() {
  const [data, setData] = useState<Pemancingan[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<"list" | "detail">("list");
  const [selectedPemancingan, setSelectedPemancingan] = useState<Pemancingan | null>(null);
  const [ulasan, setUlasan] = useState<UlasanType[]>([]);
  const [ulasanLoading, setUlasanLoading] = useState(false);

  const [username, setUsername] = useState("");
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");

  const [bookingError, setBookingError] = useState("");
  const [finishedBookings, setFinishedBookings] = useState<number[]>([]);


  useEffect(() => {
    fetchPemancingan();
    fetchFinishedBookings();
  }, []);

  const fetchPemancingan = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/pemancingan`);
      const json: Pemancingan[] = await res.json();

      const withRating = await Promise.all(
        json.map(async (item) => {
          const r = await fetch(
            `${API_BASE_URL}/api/ulasan?tempat=${encodeURIComponent(item.nama_pemancingan)}`
          );
          const reviews: UlasanType[] = await r.json();

          const avgRating =
            reviews.length > 0
              ? Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length)
              : 0;

          return { ...item, rating: avgRating };
        })
      );

      setData(withRating);
    } catch (err) {
      console.log(err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFinishedBookings = async () => {
    try {
      setBookingError("");
      const token = await AsyncStorage.getItem("token");
      if (!token) { setFinishedBookings([]); setBookingError("Silakan login ulang."); return; }
      const res = await fetch(`${API_BASE_URL}/api/transaksi/finished`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Gagal memeriksa booking");
      const json: { id_pemancingan: number }[] = await res.json();
      setFinishedBookings(json.map(b => Number(b.id_pemancingan)));
    } catch (err) {
      console.log(err);
      setFinishedBookings([]);
      setBookingError("Gagal memeriksa riwayat. Coba kembali atau login ulang.");
    }
  };

  const openDetail = async (pemancingan: Pemancingan) => {
    setFinishedBookings([]);
    await fetchFinishedBookings();
    setSelectedPemancingan(pemancingan);
    setCurrentView("detail");
    setUlasanLoading(true);

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/ulasan?tempat=${encodeURIComponent(pemancingan.nama_pemancingan)}`
      );
      const json: UlasanType[] = await res.json();
      setUlasan(json);
    } catch (err) {
      console.log(err);
      setUlasan([]);
    } finally {
      setUlasanLoading(false);
    }
  };

  const goBack = () => {
    setCurrentView("list");
    setSelectedPemancingan(null);
    setUlasan([]);
    setUsername("");
    setRating("5");
    setComment("");
  };

  const submitUlasan = async () => {
    if (!comment.trim()) {
      notify("Error", "Komentar harus diisi!");
      return;
    }

    if (!selectedPemancingan || !finishedBookings.includes(Number(selectedPemancingan.id_pemancingan))) {
      notify("Error", "Anda belum menyelesaikan transaksi di tempat ini!");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/ulasan`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          tempat: selectedPemancingan?.nama_pemancingan,
          username,
          rating: Number(rating),
          comment,
        }),
      });

      if (res.ok) {
        const json: UlasanType[] = await res.json();
        setUlasan(json);
        notify("Berhasil", "Ulasan berhasil ditambahkan!");
        setUsername("");
        setRating("5");
        setComment("");
        fetchPemancingan();
      } else {
        notify("Error", (await res.json()).error || "Gagal menambahkan ulasan");
      }
    } catch (err) {
      console.log(err);
      notify("Error", "Terjadi kesalahan saat menambahkan ulasan");
    }
  };

  const renderList = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>Daftar Pemancingan</Text>

      {data.length === 0 && <Text style={styles.emptyText}>Data pemancingan belum tersedia</Text>}

      <View style={styles.cardContainer}>
        {data.map((item) => (
          <TouchableOpacity
            key={item.id_pemancingan}
            style={styles.card}
            onPress={() => openDetail(item)}
          >
            {item.image ? (
              <Image
                source={{ uri: `${API_BASE_URL}/uploads/${item.image}` }}
                style={styles.cardImage}
              />
            ) : (
              <View style={styles.noImage}>
                <Text>Tidak ada gambar</Text>
              </View>
            )}
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>{item.nama_pemancingan}</Text>
              <Text style={styles.cardLocation}>📍 {item.lokasi ?? "-"}</Text>
              <Text style={styles.price}>
                Rp {Number(item.harga_per_jam ?? 0).toLocaleString("id-ID")} / jam
              </Text>
              <Text style={styles.stars}>{"⭐".repeat(item.rating ?? 0)}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  const renderDetail = () => {
    const canReview = selectedPemancingan && finishedBookings.includes(Number(selectedPemancingan.id_pemancingan));

    return (
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Ulasan {selectedPemancingan?.nama_pemancingan}</Text>

        {ulasanLoading ? (
          <ActivityIndicator size="large" style={{ marginTop: 40 }} />
        ) : ulasan.length === 0 ? (
          <Text>Tidak ada ulasan.</Text>
        ) : (
          ulasan.map((r, i) => (
            <View key={i} style={styles.ulasanCard}>
              <Text style={{ fontWeight: "600" }}>{r.username}</Text>
              <Text>{"⭐".repeat(r.rating)}</Text>
              <Text>{r.comment}</Text>
            </View>
          ))
        )}

        {/* FORM TAMBAH ULASAN */}
        <View style={styles.form}>
          <Text style={{ fontWeight: "600", marginBottom: 4 }}>Tambah Ulasan</Text>
          {!canReview ? (
            <Text style={{ color: "red", marginTop: 10 }}>
              {bookingError || "Anda belum menyelesaikan transaksi di tempat ini, tidak bisa mengulas."}
            </Text>
          ) : (
            <>
              <TextInput
                placeholder="Rating (1-5)"
                value={rating}
                onChangeText={setRating}
                keyboardType="numeric"
                style={styles.input}
              />
              <TextInput
                placeholder="Komentar"
                value={comment}
                onChangeText={setComment}
                style={[styles.input, { height: 80 }]}
                multiline
              />
              <TouchableOpacity style={styles.submitBtn} onPress={submitUlasan}>
                <Text style={styles.submitBtnText}>Kirim</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* TOMBOL KEMBALI */}
        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <Text style={styles.backBtnText}>← Kembali</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 40 }} />
      ) : currentView === "list" ? (
        renderList()
      ) : (
        renderDetail()
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f5f6" },
  content: { padding: 20, paddingBottom: 40 },
  title: { textAlign: "center", fontSize: 24, fontWeight: "700", marginBottom: 20 },
  emptyText: { textAlign: "center", color: "#888" },
  cardContainer: { alignItems: "center" },
  card: { width: 300, backgroundColor: "#fff", marginBottom: 16, borderRadius: 8, overflow: "hidden", elevation: 4 },
  cardImage: { width: "100%", height: 150 },
  noImage: { height: 150, justifyContent: "center", alignItems: "center", backgroundColor: "#eee" },
  cardInfo: { padding: 14 },
  cardTitle: { fontSize: 16, fontWeight: "700" },
  cardLocation: { color: "#555", marginVertical: 4 },
  price: { fontWeight: "600", color: "#1a7f37" },
  stars: { marginTop: 4 },
  ulasanCard: { backgroundColor: "#fff", padding: 12, marginBottom: 12, borderRadius: 8, elevation: 2 },
  form: { marginTop: 20, padding: 12, backgroundColor: "#fff", borderRadius: 8, elevation: 2 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, paddingHorizontal: 10, marginBottom: 10, height: 40 },
  submitBtn: {
    backgroundColor: '#1a252f',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    elevation: 3,
  },
  submitBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  backBtn: {
    backgroundColor: '#1a252f',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 20,
    marginBottom: 10,
    elevation: 2,
  },
  backBtnText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
});