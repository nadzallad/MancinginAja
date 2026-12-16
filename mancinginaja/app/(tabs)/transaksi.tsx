
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * ===== TYPES =====
 */

interface TransaksiItem {
  id?: number;
  nama: string;
  harga: number;
  jumlah?: number;
  subtotal?: number;
  type?: string;
}

interface Transaksi {
  id: number;
  tanggal: string;
  jadwal_booking?: string;
  jadwal_selesai?: string;
  nama_pemancingan?: string;
  durasi?: number;
  status_booking?: string;
  metode_bayar?: string;
  total_harga: number;
  items: TransaksiItem[];
  type: string;
}

export default function RiwayatTransaksi() {
  const [now, setNow] = useState(Date.now());
  const [search, setSearch] = useState("");
  const [daftarTransaksi, setDaftarTransaksi] = useState<Transaksi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * ===== API CONFIGURATION =====
   */

  const BASE_URL =
    Platform.OS === "web"
      ? "http://localhost:3000"
      : "http://192.168.101.16:3000";

  /**
   * ===== FORMAT DATA TRANSAKSI =====
   */

  const formatDataTransaksi = (data: any): Transaksi[] => {
    console.log("DEBUG - Data transaksi diterima:", data);
    console.log("DEBUG - Apakah array:", Array.isArray(data));

    let transaksiArray: any[] = [];

    if (Array.isArray(data)) {
      transaksiArray = data;
    } else if (Array.isArray(data?.transaksi)) {
      transaksiArray = data.transaksi;
    } else if (Array.isArray(data?.data)) {
      transaksiArray = data.data;
    } else if (Array.isArray(data?.results)) {
      transaksiArray = data.results;
    } else {
      throw new Error(
        "Format data transaksi dari server tidak valid."
      );
    }

    return transaksiArray.map((trx: any) => ({
      ...trx,
      id: Number(trx.id),
      total_harga: Number(trx.total_harga) || 0,
      items: Array.isArray(trx.items)
        ? trx.items.map((item: any) => ({
            ...item,
            id: item.id || Math.random(),
            harga: Number(item.harga) || 0,
            nama: item.nama || "Item tanpa nama",
            jumlah: Number(item.jumlah) || 1,
            subtotal: Number(item.subtotal) || 0,
          }))
        : [],
    }));
  };

  /**
   * ===== AMBIL USER ID =====
   */

  const getUserId = async (): Promise<string | null> => {
    let userId = await AsyncStorage.getItem("user_id");

    console.log("DEBUG - user_id AsyncStorage:", userId);

    if (!userId) {
      const userStr = await AsyncStorage.getItem("user");

      console.log("DEBUG - User AsyncStorage:", userStr);

      if (userStr) {
        try {
          const user = JSON.parse(userStr);

          userId = String(
            user.id || user.user_id || user.userId || ""
          );

          console.log("DEBUG - User ID dari object:", userId);
        } catch (err) {
          console.error("Error parsing user:", err);
        }
      }
    }

    return userId || null;
  };

  /**
   * ===== FETCH TRANSAKSI =====
   */

  const fetchTransaksi = async () => {
    try {
      setError(null);
      setLoading(true);

      const userId = await getUserId();

      if (!userId) {
        setDaftarTransaksi([]);
        setError("Silakan login untuk melihat riwayat transaksi.");
        return;
      }

      const url = `${BASE_URL}/api/transaksi/${userId}`;

      console.log("DEBUG - URL transaksi:", url);

      const controller = new AbortController();

      const timeoutId = setTimeout(() => {
        controller.abort();
      }, 10000);

      try {
        const res = await fetch(url, {
          method: "GET",
          signal: controller.signal,
        });

        console.log("DEBUG - Response status:", res.status);

        const responseText = await res.text();

        console.log("DEBUG - Response body:", responseText);

        let data: any;

        try {
          data = JSON.parse(responseText);
        } catch {
          throw new Error("Server mengirim respons yang bukan JSON.");
        }

        if (!res.ok) {
          throw new Error(
            data?.error ||
              data?.message ||
              `Gagal mengambil transaksi. Error ${res.status}`
          );
        }

        const formattedData = formatDataTransaksi(data);

        console.log(
          "DEBUG - Jumlah transaksi:",
          formattedData.length
        );

        setDaftarTransaksi(formattedData);
      } finally {
        clearTimeout(timeoutId);
      }
    } catch (err: any) {
      console.error("DEBUG - Gagal load transaksi:", err);

      let errorMessage = "Gagal memuat transaksi.";

      if (err.name === "AbortError") {
        errorMessage = "Timeout: Server terlalu lama merespons.";
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      setDaftarTransaksi([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * ===== LOAD DATA =====
   */

  useEffect(() => {
    fetchTransaksi();
  }, []);

  /**
   * ===== UPDATE WAKTU =====
   */

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  /**
   * ===== PEMBATALAN PESANAN =====
   */

  const cancel = async (id: number) => {
    try {
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        throw new Error(
          "Sesi login tidak ditemukan. Silakan login ulang."
        );
      }

      console.log("Membatalkan pesanan ID:", id);

      const res = await fetch(
        `${BASE_URL}/api/transaksi/${id}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      console.log("Status response:", res.status);
      console.log("Response pembatalan:", data);

      if (!res.ok) {
        throw new Error(
          data.error || "Gagal membatalkan pesanan."
        );
      }

      setDaftarTransaksi((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, status_booking: "dibatalkan" }
            : t
        )
      );

      if (Platform.OS === "web") {
        window.alert("Pesanan berhasil dibatalkan!");
      } else {
        Alert.alert(
          "Berhasil",
          "Pesanan berhasil dibatalkan!"
        );
      }
    } catch (err: any) {
      console.error("Error pembatalan:", err);

      if (Platform.OS === "web") {
        window.alert("Gagal: " + err.message);
      } else {
        Alert.alert("Gagal", err.message);
      }
    }
  };

  /**
   * ===== FILTER TRANSAKSI =====
   */

  const filteredTransaksi = useMemo(() => {
    const transaksi = Array.isArray(daftarTransaksi)
      ? daftarTransaksi
      : [];

    return transaksi.filter((trx) => {
      const keyword = search.toLowerCase();

      const tanggalStr = trx.tanggal
        ? new Date(trx.tanggal)
            .toLocaleDateString("id-ID")
            .toLowerCase()
        : "";

      const itemNames = Array.isArray(trx.items)
        ? trx.items
            .map((item) => item.nama?.toLowerCase() || "")
            .join(" ")
        : "";

      return (
        tanggalStr.includes(keyword) ||
        (trx.nama_pemancingan || "")
          .toLowerCase()
          .includes(keyword) ||
        itemNames.includes(keyword) ||
        (trx.metode_bayar || "")
          .toLowerCase()
          .includes(keyword) ||
        (trx.type || "").toLowerCase().includes(keyword)
      );
    });
  }, [search, daftarTransaksi]);

  /**
   * ===== FORMAT TANGGAL =====
   */

  const formatTanggal = (tanggal: string) => {
    return (
      new Date(tanggal).toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }) + " WIB"
    );
  };

  /**
   * ===== FORMAT RUPIAH =====
   */

  const formatRupiah = (amount: number) => {
    return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
  };

  /**
   * ===== STATUS BOOKING =====
   */

  const getStatusBooking = (item: Transaksi) => {
    if (item.status_booking === "dibatalkan") {
      return "Dibatalkan";
    }

    if (!item.jadwal_booking) {
      return "Jadwal belum tersedia";
    }

    const sekarang = now;
    const mulai = new Date(item.jadwal_booking).getTime();

    const selesai = item.jadwal_selesai
      ? new Date(item.jadwal_selesai).getTime()
      : mulai + Number(item.durasi || 1) * 3600000;

    if (sekarang >= selesai) {
      return "Selesai";
    }

    if (sekarang >= mulai) {
      return "Sedang Berlangsung";
    }

    return "Menunggu Jadwal";
  };

  /**
   * ===== LOADING =====
   */

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#283593" />
        <Text style={styles.loadingText}>
          Memuat transaksi...
        </Text>
      </View>
    );
  }

  /**
   * ===== ERROR =====
   */

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorIcon}>⚠️</Text>

        <Text style={styles.errorText}>{error}</Text>

        <TouchableOpacity
          style={styles.retryButton}
          onPress={fetchTransaksi}
        >
          <Text style={styles.retryButtonText}>
            Coba Lagi
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  /**
   * ===== TAMPILAN UTAMA =====
   */

  return (
    <View style={styles.container}>
      {/* HEADER */}

      <View style={styles.header}>
        <Text style={styles.title}>
          📋 Riwayat Transaksi
        </Text>

        <View style={styles.searchBox}>
          <TextInput
            placeholder="Cari transaksi..."
            value={search}
            onChangeText={setSearch}
            style={styles.input}
            placeholderTextColor="#888"
          />

          <TouchableOpacity>
            <Image
              source={require("../../assets/images/search.png")}
              style={styles.searchIcon}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* LIST TRANSAKSI */}

      <FlatList
        data={filteredTransaksi}
        keyExtractor={(item) =>
          `${item.id}-${item.type || "transaksi"}`
        }
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📭</Text>

            <Text style={styles.emptyText}>
              {search
                ? "Transaksi tidak ditemukan"
                : "Belum ada transaksi"}
            </Text>

            <Text style={styles.emptySubText}>
              Lakukan pemesanan terlebih dahulu
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.transaksiBox}>
            <View style={styles.transaksiHeader}>
              <Text style={styles.tanggal}>
                📅 {formatTanggal(item.tanggal)}
              </Text>

              <Text style={styles.typeBadge}>
                {item.type === "pemesanan"
                  ? "Pemesanan"
                  : item.type === "booking"
                    ? "Booking"
                    : item.type === "sewa"
                      ? "Sewa"
                      : item.type || "Transaksi"}
              </Text>
            </View>

            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                marginBottom: 8,
              }}
            >
              {item.nama_pemancingan ||
                "Nama pemancingan belum tersedia"}
            </Text>

            <Text>
              Jadwal:{" "}
              {item.jadwal_booking
                ? new Date(
                    item.jadwal_booking
                  ).toLocaleString("id-ID", {
                    timeZone: "Asia/Jakarta",
                  }) + " WIB"
                : "Belum tersedia"}
            </Text>

            <Text
              style={{
                fontWeight: "600",
                color:
                  getStatusBooking(item) === "Dibatalkan"
                    ? "#dc2626"
                    : getStatusBooking(item) === "Selesai"
                      ? "#16a34a"
                      : getStatusBooking(item) ===
                          "Sedang Berlangsung"
                        ? "#d97706"
                        : "#2563eb",
              }}
            >
              Status: {getStatusBooking(item)}
            </Text>

            {item.status_booking === "aktif" &&
              item.jadwal_booking &&
              now <
                new Date(item.jadwal_booking).getTime() +
                  Number(item.durasi || 0) * 3600000 && (
                <TouchableOpacity
                  disabled={
                    now >=
                    new Date(
                      item.jadwal_booking
                    ).getTime() -
                      3600000
                  }
                  style={{
                    padding: 10,
                    marginVertical: 8,
                    borderRadius: 6,
                    backgroundColor:
                      now <
                      new Date(
                        item.jadwal_booking
                      ).getTime() -
                        3600000
                        ? "#b91c1c"
                        : "#888",
                  }}
                  onPress={() => {
                    if (Platform.OS === "web") {
                      if (
                        window.confirm(
                          "Batalkan pesanan ini?"
                        )
                      ) {
                        cancel(item.id);
                      }
                    } else {
                      Alert.alert(
                        "Konfirmasi",
                        "Batalkan pesanan ini?",
                        [
                          {
                            text: "Tidak",
                            style: "cancel",
                          },
                          {
                            text: "Ya",
                            onPress: () => cancel(item.id),
                          },
                        ]
                      );
                    }
                  }}
                >
                  <Text
                    style={{
                      color: "white",
                      textAlign: "center",
                    }}
                  >
                    {now <
                    new Date(
                      item.jadwal_booking
                    ).getTime() -
                      3600000
                      ? "Batalkan Pesanan"
                      : "Batas pembatalan telah lewat"}
                  </Text>
                </TouchableOpacity>
              )}

            {item.metode_bayar && (
              <Text style={styles.metodeBayar}>
                💳 {item.metode_bayar}
              </Text>
            )}

            {item.items && item.items.length > 0 ? (
              item.items.map((i, idx) => (
                <View key={idx} style={styles.itemRow}>
                  <Text style={styles.itemText}>
                    • {i.nama}
                    {i.jumlah && i.jumlah > 1
                      ? ` (${i.jumlah}x)`
                      : ""}
                  </Text>

                  <Text style={styles.itemHarga}>
                    {formatRupiah(i.harga)}

                    {i.jumlah &&
                      i.jumlah > 1 &&
                      i.subtotal && (
                        <Text style={styles.subtotalText}>
                          {" "}
                          ({formatRupiah(i.subtotal)})
                        </Text>
                      )}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.noItemsText}>
                Tidak ada item detail
              </Text>
            )}

            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>
                Total:
              </Text>

              <Text style={styles.totalAmount}>
                {formatRupiah(item.total_harga)}
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

/**
 * ===== STYLES =====
 */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: "#d32f2f",
    textAlign: "center",
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: "#283593",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  debugButton: {
    backgroundColor: "#666",
    padding: 8,
    borderRadius: 5,
    alignSelf: "center",
    marginBottom: 10,
  },
  debugButtonText: {
    color: "#fff",
    fontSize: 12,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#283593",
    textAlign: "center",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 14,
    color: "#333",
  },
  searchIcon: {
    width: 20,
    height: 20,
    tintColor: "#666",
  },
  transaksiBox: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  transaksiHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  tanggal: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  typeBadge: {
    backgroundColor: "#e3f2fd",
    color: "#1976d2",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: "600",
  },
  metodeBayar: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  itemText: {
    fontSize: 14,
    color: "#333",
    flex: 1,
  },
  itemHarga: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  subtotalText: {
    fontSize: 12,
    color: "#666",
    fontStyle: "italic",
  },
  noItemsText: {
    fontSize: 14,
    color: "#999",
    fontStyle: "italic",
    marginBottom: 8,
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2E7D32",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: "#888",
    textAlign: "center",
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: "#aaa",
    textAlign: "center",
  },
});
