import React, { useState, useEffect } from 'react';
import { useFocusEffect } from 'expo-router'; 
import { useCallback } from 'react';

import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  Image, 
  RefreshControl, 
  Platform 
} from 'react-native';
import { useRouter } from 'expo-router';
import { styles } from '../../styles/komunitas.style';

const API_URL =
  Platform.OS === "web"
    ? "http://localhost:3000"
    : "http://10.0.2.2:3000";

// console.log("API URL Otomatis:", API_URL); // Boleh dicek nanti

export default function KomunitasScreen() {
  const router = useRouter();
  const [komunitas, setKomunitas] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchKomunitas = async () => {
    try {
      console.log("Mencoba ambil data dari:", `${API_URL}/api/komunitas`); // Cek log ini nanti
      
      const response = await fetch(`${API_URL}/api/komunitas`);
      
      const data = await response.json();
      console.log("Data berhasil didapat:", data); // Cek apakah array kosong atau ada isinya
      setKomunitas(data);
    } catch (error) {
      console.error('Gagal mengambil data komunitas:', error);
    }
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await fetchKomunitas();
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchKomunitas(); // Dia bakal manggil data setiap layar ini FOKUS/DIBUKA
    }, [])
  );

  const getImageUri = (filename: string) => {
    // Kalau gak ada nama file, kasih placeholder
    if (!filename) return 'https://via.placeholder.com/150';
    
    if (filename.startsWith('http')) return filename;

    return `${API_URL}/uploads/${filename}`;
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.pageTitle}>Komunitas 🎣</Text>

        <TouchableOpacity 
          style={styles.buatBtn} 
          onPress={() => router.push('/(tabs)/form-komunitas')} 
        >
          <Text style={styles.buatBtnText}>Buat Komunitas Baru +</Text>
        </TouchableOpacity>

        <View style={styles.listContainer}>
          {/* Cek jika data masih kosong */}
          {komunitas.length === 0 ? (
            <Text style={{textAlign: 'center', marginTop: 20, color: 'gray'}}>Belum ada komunitas...</Text>
          ) : (
            komunitas.map((item: any) => (
              <View key={item.id} style={styles.card}>
                <Image source={{ uri: getImageUri(item.gambar) }} style={styles.cardImage} resizeMode="cover"/>
                
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>
                      <Text style={styles.dot}>• </Text>{item.nama}
                  </Text>
                  <Text style={styles.cardText}>📍 {item.lokasi}</Text>
                  <Text style={styles.cardText}>👥 {item.anggota} Anggota</Text>

                  <TouchableOpacity 
                    style={styles.detailBtn}
                    onPress={() => {
                      router.push({
                        pathname: '/(tabs)/detail-komunitas',
                        params: { 
                          nama: item.nama, 
                          gambar: item.gambar,
                          lokasi: item.lokasi,
                          anggota: item.anggota,
                          deskripsi: item.deskripsi,
                          link_wa: item.link_wa
                        }
                      });
                    }}
                  >
                    <Text style={styles.detailBtnText}>selengkapnya..</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}