import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const BASE_URL =
  Platform.OS === "web"
    ? "http://localhost:3000"
    : "http://10.0.2.2:3000";

interface Pemancingan {
  id_pemancingan: number;
  nama_pemancingan: string;
  harga_per_jam: number;
}

interface Alat {
  id_alat: number;
  nama_alat: string;
  harga: number;
  jumlah: number;
}

interface Keranjang {
  pemancingan: Pemancingan;
  jam: number;
  alat: Alat[];
}

export default function FormPemesanan() {
  const [keranjang, setKeranjang] = useState<Keranjang | null>(null);
  const [tanggalBooking, setTanggalBooking] = useState("");
  const [jamBooking, setJamBooking] = useState("");
  const [jamMulai, setJamMulai] = useState("");
  const [menitMulai, setMenitMulai] = useState("");
  const hariIni = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const tanggalPilihan = Array.from({ length: 90 }, (_, i) => {
    const d = new Date(`${hariIni}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  });
  const pilihJam = (jam: string, menit: string) => {
    setJamMulai(jam);
    setMenitMulai(menit);
    setJamBooking(jam && menit ? `${jam}:${menit}` : "");
  };
  const [nama, setNama] = useState("");
  const [posisi, setPosisi] = useState("");
  const [metodeBayar, setMetodeBayar] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      
      const storedId = await AsyncStorage.getItem("user_id");
      const storedUser = await AsyncStorage.getItem("user");
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;
      const foundId = storedId || parsedUser?.id || parsedUser?.user_id || parsedUser?.userId;
      setUserId(foundId ? String(foundId) : null);

      // Load keranjang
      const data = await AsyncStorage.getItem("keranjang");
      console.log("Keranjang data:", data);
      
      if (!data) {
        Alert.alert("Keranjang kosong", "Silakan pilih tempat terlebih dahulu", [
          { text: "OK", onPress: () => router.replace("/pilihTempat") }
        ]);
        return;
      }
      
      const parsedKeranjang = JSON.parse(data);
      setKeranjang(parsedKeranjang);
      
    } catch (error) {
      console.error("Error loading data:", error);
      Alert.alert("Error", "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#fff" }}>Memuat data...</Text>
      </View>
    );
  }

  if (!keranjang) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#fff" }}>Keranjang tidak ditemukan</Text>
        <TouchableOpacity 
          style={styles.retryBtn}
          onPress={() => router.replace("/pilihTempat")}
        >
          <Text style={styles.retryBtnText}>Pilih Tempat</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* JAM */
  const tambahJam = () =>
    setKeranjang({ ...keranjang, jam: keranjang.jam + 1 });

  const kurangJam = () =>
    setKeranjang({
      ...keranjang,
      jam: Math.max(1, keranjang.jam - 1),
    });

  /* ALAT */
  const updateJumlahAlat = (id_alat: number, delta: number) => {
    const alatBaru = keranjang.alat
      .map((a) =>
        a.id_alat === id_alat ? { ...a, jumlah: a.jumlah + delta } : a
      )
      .filter((a) => a.jumlah > 0);
    setKeranjang({ ...keranjang, alat: alatBaru });
  };

  /* HARGA */
  const hargaTempat = keranjang.jam * keranjang.pemancingan.harga_per_jam;
  const hargaAlat = keranjang.alat.reduce(
    (sum, a) => sum + a.harga * a.jumlah,
    0
  );
  const totalHarga = hargaTempat + hargaAlat;

  /* SUBMIT */
  const submit = async () => {
    try {
      setIsSubmitting(true);
      
      // Cek user_id sekali lagi sebelum submit
      let finalUserId = userId;
      
      if (!finalUserId) {
        // Coba ambil ulang dari storage
        finalUserId = await AsyncStorage.getItem("user_id");
        
        if (!finalUserId) {
          const userData = await AsyncStorage.getItem("user");
          if (userData) {
            const parsed = JSON.parse(userData);
            finalUserId = parsed.id || parsed.user_id || parsed.userId;
          }
        }
      }
      
      console.log("Final User ID untuk submit:", finalUserId);
      
      if (!finalUserId) {
        Alert.alert(
          "Login Diperlukan", 
          "Silakan login terlebih dahulu untuk melanjutkan pemesanan",
          [
            { 
              text: "Login", 
              onPress: () => {
                router.replace("/(tabs)");
              }
            },
            {
              text: "Batal",
              style: "cancel"
            }
          ]
        );
        setIsSubmitting(false);
        return;
      }

      const token = await AsyncStorage.getItem("token");
      console.log("Token untuk request:", token ? "Ada" : "Tidak ada");

      if (!token) {
        Alert.alert("Error", "Token tidak ditemukan. Silakan login ulang.");
        setIsSubmitting(false);
        return;
      }

      const jadwal = new Date(`${tanggalBooking}T${jamBooking}:00+07:00`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggalBooking) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(jamBooking) || !Number.isFinite(jadwal.getTime()) || jadwal.getTime() <= Date.now() || new Date(jadwal.getTime()+7*3600000).toISOString().slice(0,10) !== tanggalBooking) {
        throw new Error("Masukkan tanggal dan jam booking mendatang yang valid (WIB).");
      }
      // Validasi batas pemesanan H-2 jam
      if (jadwal.getTime() <= Date.now() + 2 * 3600000) {
        throw new Error(
          "Pemesanan harus dilakukan lebih dari 2 jam sebelum jadwal memancing."
        );
      }
      const payload = {
        jadwal_booking: jadwal.toISOString(),
        userId: finalUserId,
        nama,
        posisi_tempat: posisi,
        id_pemancingan: keranjang.pemancingan.id_pemancingan,
        durasi: keranjang.jam,
        harga_tempat: hargaTempat,
        metode_bayar: metodeBayar,
        items: keranjang.alat.map((a) => ({
          id_alat: a.id_alat,
          jumlah: a.jumlah,
        })),
      };

      console.log("Payload yang dikirim:", payload);

      const res = await fetch(`${BASE_URL}/api/pemesanan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      console.log("Response dari server:", result);

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error("Sesi telah berakhir. Silakan login ulang.");
        }
        throw new Error(result.error || "Gagal melakukan pemesanan");
      }

      // Hapus keranjang setelah pemesanan berhasil
      await AsyncStorage.removeItem("keranjang");

      // Reset seluruh state pemesanan
      setKeranjang(null);
      setNama("");
      setPosisi("");
      setTanggalBooking("");
      setJamBooking("");
      setJamMulai("");
      setMenitMulai("");
      setMetodeBayar("");
      setShowModal(false);
      
      if (Platform.OS === "web") {
        window.alert(`Pemesanan berhasil! ID: ${result.id_pemesanan}`);
        router.replace("/(tabs)");
        return;
      }
      Alert.alert(
        "Sukses", 
        `Pemesanan berhasil!\nID Pemesanan: ${result.id_pemesanan}\nTotal: Rp ${result.total_harga?.toLocaleString("id-ID")}`,
        [
          { 
            text: "OK", 
            onPress: () => router.replace("/(tabs)")
          }
        ]
      );

    } catch (err: any) {
      console.error("Error submit:", err);
      if (Platform.OS === "web") window.alert(err.message || "Terjadi kesalahan saat memproses pemesanan");
      else Alert.alert("Error", err.message || "Terjadi kesalahan saat memproses pemesanan");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Form Pemesanan</Text>
        <Text style={styles.subtitle}>
          📍 {keranjang.pemancingan.nama_pemancingan}
        </Text>

        {/* INFO USER */}
        {userId && (
          <View style={styles.userInfo}>
            <Text style={styles.userInfoText}>
              User ID: {userId.substring(0, 8)}...
            </Text>
          </View>
        )}

        {/* DATA PEMESAN */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Data Pemesan</Text>
          <TextInput
            style={styles.input}
            placeholder="Nama Pemesan"
            value={nama}
            onChangeText={setNama}
          />
        </View>

        {/* POSISI */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Posisi Duduk</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Kolam A - No 5"
            value={posisi}
            onChangeText={setPosisi}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Jadwal Booking (WIB)</Text>
          <Text style={{ marginBottom: 6 }}>Tanggal booking</Text>
          <View style={styles.pickerBox}>
            {Platform.OS === "web" ? (
              <input type="date" min={hariIni} value={tanggalBooking}
                onChange={(e) => setTanggalBooking(e.target.value)}
                style={{ padding: 12, border: 0, borderRadius: 8, width: "100%", boxSizing: "border-box", fontSize: 16 }} />
            ) : (
              <Picker selectedValue={tanggalBooking} onValueChange={setTanggalBooking}>
                <Picker.Item label="Pilih tanggal" value="" />
                {tanggalPilihan.map(t => <Picker.Item key={t} label={t.split("-").reverse().join("/")} value={t} />)}
              </Picker>
            )}
          </View>
          <Text style={{ marginTop: 12, marginBottom: 6 }}>Jam mulai (WIB)</Text>
          <View style={styles.rowCenter}>
            <View style={[styles.pickerBox, { flex: 1 }]}>
              <Picker selectedValue={jamMulai} onValueChange={(v) => pilihJam(v, menitMulai)}>
                <Picker.Item label="Jam" value="" />
                {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")).map(v => <Picker.Item key={v} label={v} value={v} />)}
              </Picker>
            </View>
            <Text style={{ marginHorizontal: 10 }}>:</Text>
            <View style={[styles.pickerBox, { flex: 1 }]}>
              <Picker selectedValue={menitMulai} onValueChange={(v) => pilihJam(jamMulai, v)}>
                <Picker.Item label="Menit" value="" />
                {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map(v => <Picker.Item key={v} label={v} value={v} />)}
              </Picker>
            </View>
          </View>
        </View>
        <Text
        style={{
          color: "#d97706",
          fontSize: 12,
          marginTop: 8,
          marginBottom: 12,
        }}
      >
        * Pemesanan wajib dilakukan lebih dari 2 jam sebelum
        jadwal memancing. Pembatalan hanya dapat dilakukan
        sebelum H-1 jam.
      </Text>
        {/* DURASI */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Durasi Memancing</Text>
          <View style={styles.rowCenter}>
            <TouchableOpacity style={styles.btn} onPress={kurangJam}>
              <Text style={styles.btnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.count}>{keranjang.jam} Jam</Text>
            <TouchableOpacity style={styles.btn} onPress={tambahJam}>
              <Text style={styles.btnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ALAT */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Alat Disewa</Text>
          {keranjang.alat.length === 0 && (
            <Text style={styles.empty}>Tidak ada alat disewa</Text>
          )}
          {keranjang.alat.map((a) => (
            <View key={a.id_alat} style={styles.row}>
              <Text style={{ flex: 1 }}>{a.nama_alat}</Text>
              <TouchableOpacity
                style={styles.btnMini}
                onPress={() => updateJumlahAlat(a.id_alat, -1)}
              >
                <Text>−</Text>
              </TouchableOpacity>
              <Text style={styles.countMini}>{a.jumlah}</Text>
              <TouchableOpacity
                style={styles.btnMini}
                onPress={() => updateJumlahAlat(a.id_alat, 1)}
              >
                <Text>+</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* METODE BAYAR */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Metode Pembayaran</Text>
          <View style={styles.pickerBox}>
            <Picker selectedValue={metodeBayar} onValueChange={setMetodeBayar}>
              <Picker.Item label="Pilih Metode" value="" />
              <Picker.Item label="QRIS" value="QRIS" />
              <Picker.Item label="Transfer Bank" value="Transfer Bank" />
              <Picker.Item label="Cash" value="Cash" />
            </Picker>
          </View>
        </View>

        {/* TOTAL */}
        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>Total Pembayaran</Text>
          <Text style={styles.totalText}>
            Rp {totalHarga.toLocaleString("id-ID")}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.submit, isSubmitting && styles.submitDisabled]}
          onPress={() => {
            if (!nama.trim()) {
              Alert.alert("Peringatan", "Nama pemesan harus diisi");
              return;
            }
            if (!posisi.trim()) {
              Alert.alert("Peringatan", "Posisi tempat harus diisi");
              return;
            }
            if (!metodeBayar) {
              Alert.alert("Peringatan", "Pilih metode pembayaran terlebih dahulu");
              return;
            }
            const jadwal = new Date(`${tanggalBooking}T${jamBooking}:00+07:00`);

if (
  !tanggalBooking ||
  !jamBooking ||
  !Number.isFinite(jadwal.getTime())
) {
  const pesan = "Pilih tanggal dan jam booking yang valid.";

  if (Platform.OS === "web") window.alert(pesan);
  else Alert.alert("Peringatan", pesan);

  return;
}

if (jadwal.getTime() <= Date.now() + 2 * 3600000) {
  const pesan =
    "Pemesanan harus dilakukan lebih dari 2 jam sebelum jadwal memancing.";

  if (Platform.OS === "web") window.alert(pesan);
  else Alert.alert("Peringatan", pesan);

  return;
}

setShowModal(true);
          }}
          disabled={isSubmitting}
        >
          <Text style={styles.submitText}>
            {isSubmitting ? "Memproses..." : "Pesan Sekarang"}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* MODAL */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Konfirmasi Pembayaran</Text>
            <Text style={styles.modalTotal}>
              Rp {totalHarga.toLocaleString("id-ID")}
            </Text>

            {metodeBayar === "QRIS" && (
              <Image
                source={require("../../assets/images/qriss.jpg")}
                style={{ width: 180, height: 180, marginVertical: 12 }}
              />
            )}
            {metodeBayar === "Transfer Bank" && (
              <View style={styles.bankInfo}>
                <Text style={styles.centerText}>Bank: BCA</Text>
                <Text style={styles.centerText}>No. Rekening: 1234567890</Text>
                <Text style={styles.centerText}>a.n Pemancingan</Text>
              </View>
            )}
            {metodeBayar === "Cash" && (
              <Text style={styles.centerText}>Bayar langsung di lokasi</Text>
            )}

            <Text style={styles.confirmText}>
              Pastikan data sudah benar sebelum konfirmasi
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setShowModal(false)}
                disabled={isSubmitting}
              >
                <Text style={styles.cancelBtnText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.confirmBtn]}
                onPress={() => {
                  setShowModal(false);
                  submit();
                }}
                disabled={isSubmitting}
              >
                <Text style={styles.modalBtnText}>
                  {isSubmitting ? "Memproses..." : "Konfirmasi"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ===================== STYLES ===================== */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#123456" },
  scroll: { padding: 20 },
  center: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center",
    backgroundColor: "#123456"
  },

  title: { 
    fontSize: 24, 
    fontWeight: "700", 
    color: "#fff", 
    textAlign: "center" 
  },
  subtitle: { 
    color: "#CDE7F0", 
    textAlign: "center", 
    marginBottom: 16, 
    fontWeight: "600" 
  },

  userInfo: {
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: "center"
  },
  userInfoText: {
    color: "#fff",
    fontSize: 12,
    opacity: 0.8
  },

  card: { 
    backgroundColor: "#e8eaf6", 
    borderRadius: 12, 
    padding: 14, 
    marginBottom: 14 
  },
  sectionTitle: { 
    fontWeight: "700", 
    marginBottom: 10 
  },

  input: { 
    backgroundColor: "#fff", 
    padding: 12, 
    borderRadius: 8 
  },

  row: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginVertical: 6 
  },
  rowCenter: { 
    flexDirection: "row", 
    justifyContent: "center", 
    alignItems: "center" 
  },

  btn: { 
    backgroundColor: "#95B9C7", 
    width: 42, 
    height: 42, 
    borderRadius: 21, 
    alignItems: "center", 
    justifyContent: "center" 
  },
  btnText: { 
    fontSize: 20, 
    fontWeight: "700" 
  },
  count: { 
    marginHorizontal: 20, 
    fontSize: 16, 
    fontWeight: "700" 
  },

  btnMini: { 
    backgroundColor: "#ccc", 
    width: 30, 
    height: 30, 
    borderRadius: 15, 
    alignItems: "center", 
    justifyContent: "center" 
  },
  countMini: { 
    marginHorizontal: 10 
  },

  pickerBox: { 
    backgroundColor: "#fff", 
    borderRadius: 10 
  },

  totalBox: { 
    backgroundColor: "#fff", 
    padding: 14, 
    borderRadius: 12, 
    marginBottom: 16 
  },
  totalLabel: { 
    fontWeight: "600", 
    marginBottom: 4 
  },
  totalText: { 
    fontWeight: "700", 
    fontSize: 18, 
    textAlign: "right" 
  },

  submit: { 
    backgroundColor: "#95B9C7", 
    padding: 16, 
    borderRadius: 30 
  },
  submitDisabled: { 
    backgroundColor: "#7a9ba3", 
    opacity: 0.7 
  },
  submitText: { 
    textAlign: "center", 
    fontWeight: "700",
    color: "#fff"
  },

  empty: { 
    fontStyle: "italic", 
    opacity: 0.7 
  },

  modalOverlay: { 
    flex: 1, 
    backgroundColor: "rgba(0,0,0,0.5)", 
    justifyContent: "center", 
    alignItems: "center" 
  },
  modalBox: { 
    backgroundColor: "#fff", 
    padding: 22, 
    borderRadius: 14, 
    width: "85%", 
    alignItems: "center" 
  },
  modalTitle: { 
    fontSize: 18, 
    fontWeight: "700" 
  },
  modalTotal: { 
    fontSize: 22, 
    fontWeight: "700", 
    marginVertical: 12 
  },
  bankInfo: {
    alignItems: "center",
    marginVertical: 12
  },
  centerText: { 
    textAlign: "center" 
  },
  confirmText: {
    fontSize: 12,
    color: "#666",
    marginTop: 8,
    fontStyle: "italic"
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 20
  },
  modalBtn: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    minWidth: 100,
    alignItems: "center"
  },
  cancelBtn: {
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#ddd"
  },
  cancelBtnText: {
    color: "#666",
    fontWeight: "600"
  },
  confirmBtn: {
    backgroundColor: "#4CAF50"
  },
  modalBtnText: { 
    fontWeight: "700",
    color: "#fff"
  },

  retryBtn: {
    backgroundColor: "#95B9C7",
    padding: 12,
    borderRadius: 8,
    marginTop: 16
  },
  retryBtnText: {
    color: "#fff",
    fontWeight: "600"
  }
});