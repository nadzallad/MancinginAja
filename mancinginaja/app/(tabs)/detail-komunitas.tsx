import React, { useState } from 'react';
import { 
  View, 
  Text, 
  Image, 
  ScrollView, 
  TouchableOpacity, 
  Linking, 
  Alert, 
  Platform 
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Constants from 'expo-constants'; 
import { styles } from '../../styles/detailKomunitas.style';

// LOGIC IP OTOMATIS
const getApiUrl = () => {
  const debuggerHost = Constants.expoConfig?.hostUri;
  const localhost = debuggerHost?.split(':')[0];

  if (localhost) return `http://${localhost}:3000`;
  if (Platform.OS === 'android') return 'http://10.0.2.2:3000';
  return 'http://localhost:3000';
}

const API_URL = getApiUrl();

export default function DetailKomunitas() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const [hasJoined, setHasJoined] = useState(false);

  // 👇 LOGIC BARU: TEMBAK LANGSUNG KE UPLOADS
  const getImageUri = () => {
    const gambar = params.gambar;
    if (!gambar) return 'https://via.placeholder.com/400';

    const strGambar = gambar.toString();

    // 1. Kalau Link Internet (https://...), pake langsung
    if (strGambar.startsWith('http')) {
        return strGambar;
    }

    // 2. SELAIN ITU, ANGGAP SEMUA ADA DI FOLDER UPLOADS
    // Mau 'kom4.jpg' atau '12345.jpg', semua kita cari di folder uploads.
    return `${API_URL}/uploads/${strGambar}`;
  };

  const imageUri = getImageUri();
  console.log("🔗 URL Gambar:", imageUri); // Cek terminal

  const handleJoin = () => {
    Alert.alert("Berhasil", `Kamu berhasil bergabung! 🎣`);
    setHasJoined(true);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Image 
            source={{ uri: imageUri }} 
            style={styles.image} 
            resizeMode="cover"
            onError={(e) => console.log("❌ Gagal load gambar:", e.nativeEvent.error)}
        />
        
        <View style={styles.content}>
          <Text style={styles.title}>{params.nama}</Text>
          <Text style={styles.info}>📍 {params.lokasi}</Text>
          <Text style={styles.info}>👥 {params.anggota} Anggota</Text>
          <Text style={styles.descTitle}>Deskripsi:</Text>
          <Text style={styles.desc}>{params.deskripsi || "Tidak ada deskripsi."}</Text>

          <TouchableOpacity 
            style={hasJoined ? [styles.btn, styles.btnDisabled] : styles.btn} 
            onPress={handleJoin} 
            disabled={hasJoined}
          >
            <Text style={styles.btnText}>
                {hasJoined ? "Sudah Bergabung ✅" : "Gabung Komunitas"}
            </Text>
          </TouchableOpacity>

          {hasJoined && params.link_wa && params.link_wa !== '-' ? (
            <TouchableOpacity 
                style={styles.waBtn} 
                onPress={() => Linking.openURL(params.link_wa as string)}
            >
              <Text style={styles.waText}>💬 Chat WhatsApp</Text>
            </TouchableOpacity>
          ) : null}

          {/* Tombol Kembali ke List */}
          <TouchableOpacity 
            style={styles.backBtn} 
            onPress={() => router.push('/(tabs)/komunitas')}
          >
            <Text style={styles.backText}>Kembali</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={{height: 50}}/>
    </ScrollView>
  );
}