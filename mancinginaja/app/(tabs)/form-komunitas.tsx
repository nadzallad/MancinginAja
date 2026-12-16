import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, ScrollView, 
  Alert, Image, ActivityIndicator, Platform 
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import Constants from 'expo-constants'; // Pastikan ini ada
import { styles } from '../../styles/formKomunitas.style';

// 🔥 LOGIC IP OTOMATIS (Bisa Laptop & HP)
const getApiUrl = () => {
  const debuggerHost = Constants.expoConfig?.hostUri;
  const localhost = debuggerHost?.split(':')[0];

  if (localhost) return `http://${localhost}:3000`;
  if (Platform.OS === 'android') return 'http://10.0.2.2:3000'; // Fallback Emulator
  return 'http://localhost:3000';
}

const API_URL = getApiUrl();

export default function FormKomunitas() {
  const router = useRouter();
  const [nama, setNama] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [anggota, setAnggota] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [linkWa, setLinkWa] = useState('');
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const simpanKomunitas = async () => {
    if (!nama || !lokasi || !image) {
      Alert.alert("Data Kurang", "Nama, Lokasi, dan Foto wajib diisi!");
      return;
    }
    setLoading(true);

    try {
      console.log("🚀 Mengirim ke:", API_URL);

      const formData = new FormData();
      formData.append('nama', nama);
      formData.append('lokasi', lokasi);
      formData.append('anggota', anggota || '0');
      formData.append('deskripsi', deskripsi || '-');
      formData.append('link_wa', linkWa || '-');

      // 👇 INI PERBAIKAN BIAR GAMBAR GAK NULL 👇
      let localUri = image.uri;
      let filename = localUri.split('/').pop();
      let match = /\.(\w+)$/.exec(filename as string);
      let type = match ? `image/${match[1]}` : `image/jpeg`;

      // Khusus Android kadang butuh file://
      if (Platform.OS === 'android' && !localUri.startsWith('file://')) {
          localUri = 'file://' + localUri;
      }

      // Format Object Gambar
      formData.append('gambar', { 
        uri: localUri, 
        name: filename, 
        type: type 
      } as any);

      // 👇 KIRIM PAKE FETCH BIASA
      const res = await fetch(`${API_URL}/api/komunitas`, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
          // ⚠️ PENTING: JANGAN ADA 'Content-Type': 'multipart/form-data'
          // Kalau ada itu, Android bakal TIMEOUT / ERROR.
        },
      });

      const responseJson = await res.json();
      console.log("📩 Respon Server:", responseJson);

      if (res.ok) {
        Alert.alert("BERHASIL! 🎉", "Data tersimpan aman!");
        router.push('/(tabs)/komunitas');
      } else {
        Alert.alert("Gagal", responseJson.message || "Server menolak.");
      }

    } catch (err) {
      console.error("❌ Error:", err);
      Alert.alert("Error Koneksi", "Gagal nyambung. Cek apakah Backend nyala & satu WiFi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.judul}>Form Komunitas</Text>
      <View style={styles.formContainer}>
        <View style={styles.card}>
            <Text style={styles.label}>Nama Komunitas :</Text>
            <TextInput style={styles.input} value={nama} onChangeText={setNama} placeholder="Isi Nama Komunitas" />
        </View>
        <View style={styles.card}>
            <Text style={styles.label}>Lokasi :</Text>
            <TextInput style={styles.input} value={lokasi} onChangeText={setLokasi} placeholder="Isi Lokasi" />
        </View>
        <View style={styles.card}>
            <Text style={styles.label}>Jumlah Anggota :</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={anggota} onChangeText={setAnggota} placeholder="0" />
        </View>
        <View style={styles.card}>
            <Text style={styles.label}>Deskripsi :</Text>
            <TextInput style={[styles.input, styles.textArea]} multiline numberOfLines={3} value={deskripsi} onChangeText={setDeskripsi} placeholder="Isi Deskripsi" />
        </View>
        <View style={styles.card}>
            <Text style={styles.label}>Link WhatsApp :</Text>
            <TextInput style={styles.input} value={linkWa} onChangeText={setLinkWa} placeholder="https://..." />
        </View>
        <View style={styles.card}>
          <Text style={styles.label}>Foto Komunitas :</Text>
          <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
            <Text style={styles.uploadText}>{image ? '✅ Foto Siap' : '📷 Pilih Foto'}</Text>
          </TouchableOpacity>
          {image && <Image source={{ uri: image.uri }} style={styles.previewImage} />}
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={simpanKomunitas} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Simpan Komunitas</Text>}
        </TouchableOpacity>
      </View>
      <View style={{height: 50}}/>
    </ScrollView>
  );
}