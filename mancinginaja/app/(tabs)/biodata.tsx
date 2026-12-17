
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  ScrollView,
  TouchableOpacity,
  Platform,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import ModalSelector from 'react-native-modal-selector';
import { useRouter, useFocusEffect } from 'expo-router';

interface BiodataType {
  id: string | null;
  nama: string;
  tanggal_lahir: string;
  jenis_kelamin: string;
  email: string;
  domisili: string;
}

interface OptionType {
  key: number;
  label: string;
  value: string;
}

interface Wilayah {
  id: string;
  name: string;
}

type FieldMapType = {
  nama: keyof BiodataType;
  tanggal_lahir: keyof BiodataType;
  jenis_kelamin: keyof BiodataType;
  domisili: keyof BiodataType;
};

const WILAYAH_API = 'https://www.emsifa.com/api-wilayah-indonesia/api';

const BiodataDiri: React.FC = () => {
  const router = useRouter();

  const API_BASE_URL =
    Platform.OS === 'web'
      ? 'http://localhost:3000'
      : 'http://10.0.2.2:3000';

  const [biodata, setBiodata] = useState<BiodataType>({
    id: null,
    nama: '',
    tanggal_lahir: '',
    jenis_kelamin: '',
    email: '',
    domisili: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [provinsiList, setProvinsiList] = useState<Wilayah[]>([]);
  const [kabupatenList, setKabupatenList] = useState<Wilayah[]>([]);
  const [kecamatanList, setKecamatanList] = useState<Wilayah[]>([]);
  const [desaList, setDesaList] = useState<Wilayah[]>([]);

  const [provinsiId, setProvinsiId] = useState('');
  const [kabupatenId, setKabupatenId] = useState('');
  const [kecamatanId, setKecamatanId] = useState('');
  const [desaId, setDesaId] = useState('');

  const [loadingWilayah, setLoadingWilayah] = useState(false);
  const [wilayahChanged, setWilayahChanged] = useState(false);

  const jenisKelaminOptions: OptionType[] = [
    { key: 0, label: 'Pilih Jenis Kelamin', value: '' },
    { key: 1, label: 'Laki-laki', value: 'L' },
    { key: 2, label: 'Perempuan', value: 'P' },
  ];

  const fieldMap: FieldMapType = {
    nama: 'nama',
    tanggal_lahir: 'tanggal_lahir',
    jenis_kelamin: 'jenis_kelamin',
    domisili: 'domisili',
  };

  const showMessage = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // MENGAMBIL DATA WILAYAH DARI API
  const fetchWilayah = async (
    endpoint: string
  ): Promise<Wilayah[]> => {
    const response = await fetch(`${WILAYAH_API}/${endpoint}`);

    if (!response.ok) {
      throw new Error('Gagal mengambil data wilayah');
    }

    const result = await response.json();
    const wilayahData = Array.isArray(result)
      ? result
      : result.data;

    if (!Array.isArray(wilayahData)) {
      throw new Error('Format data wilayah tidak valid');
    }

    return wilayahData.map((item: any) => ({
      id: String(item.id),
      name: item.name,
    }));
  };

  // MENGISI DROPDOWN BERDASARKAN DOMISILI DATABASE
 
const loadSavedDomisili = async (domisili: string) => {
  try {
    setLoadingWilayah(true);

    // Format: Desa, Kecamatan, Kabupaten, Provinsi
    const parts = domisili
      .split(',')
      .map((item) => item.trim());

    if (parts.length !== 4) {
      console.warn('Format domisili tidak sesuai:', domisili);
      return;
    }

    const [namaDesa, namaKecamatan, namaKabupaten, namaProvinsi] = parts;

    // Normalisasi nama: mengabaikan kapitalisasi, spasi,
    // tanda baca, dan perbedaan penulisan sederhana.
    const normalize = (value: string) =>
      value
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '');

    // Memuat provinsi
    const provinsiData = await fetchWilayah('provinces.json');
    setProvinsiList(provinsiData);

    const provinsi = provinsiData.find(
      (item) => normalize(item.name) === normalize(namaProvinsi)
    );

    if (!provinsi) {
      console.warn('Provinsi tidak ditemukan:', namaProvinsi);
      console.log('Daftar provinsi:', provinsiData);
      return;
    }

    setProvinsiId(provinsi.id);

    // Memuat kabupaten/kota
    const kabupatenData = await fetchWilayah(
      `regencies/${provinsi.id}.json`
    );
    setKabupatenList(kabupatenData);

    const kabupaten = kabupatenData.find(
      (item) => normalize(item.name) === normalize(namaKabupaten)
    );

    if (!kabupaten) {
      console.warn('Kabupaten tidak ditemukan:', namaKabupaten);
      console.log('Daftar kabupaten:', kabupatenData);
      return;
    }

    setKabupatenId(kabupaten.id);

    // Memuat kecamatan
    const kecamatanData = await fetchWilayah(
      `districts/${kabupaten.id}.json`
    );
    setKecamatanList(kecamatanData);

    const kecamatan = kecamatanData.find(
      (item) => normalize(item.name) === normalize(namaKecamatan)
    );

    if (!kecamatan) {
      console.warn('Kecamatan tidak ditemukan:', namaKecamatan);
      console.log(
        'Daftar kecamatan yang tersedia:',
        kecamatanData.map((item) => item.name)
      );
      return;
    }

    setKecamatanId(kecamatan.id);

    // Memuat desa/kelurahan
    const desaData = await fetchWilayah(
      `villages/${kecamatan.id}.json`
    );
    setDesaList(desaData);

    const desa = desaData.find(
      (item) => normalize(item.name) === normalize(namaDesa)
    );

    if (!desa) {
      console.warn('Desa tidak ditemukan:', namaDesa);
      console.log('Daftar desa:', desaData);
      return;
    }

    setDesaId(desa.id);

    setWilayahChanged(false);

    console.log('Dropdown domisili berhasil diisi:', {
      provinsi: provinsi.name,
      kabupaten: kabupaten.name,
      kecamatan: kecamatan.name,
      desa: desa.name,
    });

  } catch (error) {
    console.error('Gagal mengisi domisili tersimpan:', error);
  } finally {
    setLoadingWilayah(false);
  }
};


  // MEMUAT DATA PENGGUNA
  const loadUserData = async () => {
    try {
      setIsLoading(true);

      const storedUser = await AsyncStorage.getItem('user');
      const storedToken = await AsyncStorage.getItem('token');

      if (!storedUser) {
        setBiodata({
          id: null,
          nama: '',
          tanggal_lahir: '',
          jenis_kelamin: '',
          email: '',
          domisili: '',
        });

        const provinsiData = await fetchWilayah('provinces.json');
        setProvinsiList(provinsiData);
        return;
      }

      const localUser = JSON.parse(storedUser);
      const userId = localUser.id || localUser.user_id;

      if (!userId) {
        throw new Error('ID pengguna tidak ditemukan.');
      }

      const response = await fetch(
        `${API_BASE_URL}/api/user/${userId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(storedToken
              ? { Authorization: `Bearer ${storedToken}` }
              : {}),
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || 'Gagal mengambil data pengguna.'
        );
      }

      const user = result.user || result;

      let tanggalLahir = '';
      const rawDate = user.tanggal_lahir || user.tglLahir;

      if (rawDate) {
        // Hindari perubahan tanggal karena konversi UTC
        if (
          typeof rawDate === 'string' &&
          /^\d{4}-\d{2}-\d{2}/.test(rawDate)
        ) {
          tanggalLahir = rawDate.substring(0, 10);
        } else {
          const date = new Date(rawDate);

          if (!isNaN(date.getTime())) {
            tanggalLahir = [
              date.getFullYear(),
              String(date.getMonth() + 1).padStart(2, '0'),
              String(date.getDate()).padStart(2, '0'),
            ].join('-');
          }
        }
      }

      const updatedUser = {
        ...localUser,
        ...user,
      };

      await AsyncStorage.setItem(
        'user',
        JSON.stringify(updatedUser)
      );

      const domisili = user.domisili || '';

      setBiodata({
        id: String(user.id || userId),
        nama: user.nama || '',
        email: user.email || '',
        tanggal_lahir: tanggalLahir,
        jenis_kelamin: user.jenis_kelamin || '',
        domisili,
      });

      // Isi dropdown menggunakan domisili dari database
      if (domisili) {
        await loadSavedDomisili(domisili);
      } else {
        const provinsiData = await fetchWilayah('provinces.json');
        setProvinsiList(provinsiData);
      }

      console.log('Data biodata berhasil dimuat:', user);
    } catch (error: any) {
      console.error('Error loading user data:', error);
      showMessage(
        'Error',
        error.message || 'Gagal memuat data pengguna.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // LOAD SAAT HALAMAN DIBUKA
  useFocusEffect(
    useCallback(() => {
      loadUserData();
    }, [])
  );

  // MEMILIH PROVINSI
  const handleProvinsiChange = async (id: string) => {
    setProvinsiId(id);
    setKabupatenId('');
    setKecamatanId('');
    setDesaId('');

    setKabupatenList([]);
    setKecamatanList([]);
    setDesaList([]);

    setWilayahChanged(true);

    if (!id) return;

    try {
      setLoadingWilayah(true);
      const data = await fetchWilayah(`regencies/${id}.json`);
      setKabupatenList(data);
    } catch (error) {
      console.error('Gagal memuat kabupaten:', error);
      showMessage('Error', 'Gagal memuat kabupaten/kota.');
    } finally {
      setLoadingWilayah(false);
    }
  };

  // MEMILIH KABUPATEN/KOTA
  const handleKabupatenChange = async (id: string) => {
    setKabupatenId(id);
    setKecamatanId('');
    setDesaId('');

    setKecamatanList([]);
    setDesaList([]);

    setWilayahChanged(true);

    if (!id) return;

    try {
      setLoadingWilayah(true);
      const data = await fetchWilayah(`districts/${id}.json`);
      setKecamatanList(data);
    } catch (error) {
      console.error('Gagal memuat kecamatan:', error);
      showMessage('Error', 'Gagal memuat kecamatan.');
    } finally {
      setLoadingWilayah(false);
    }
  };

  // MEMILIH KECAMATAN
  const handleKecamatanChange = async (id: string) => {
    setKecamatanId(id);
    setDesaId('');
    setDesaList([]);

    setWilayahChanged(true);

    if (!id) return;

    try {
      setLoadingWilayah(true);
      const data = await fetchWilayah(`villages/${id}.json`);
      setDesaList(data);
    } catch (error) {
      console.error('Gagal memuat desa:', error);
      showMessage('Error', 'Gagal memuat desa/kelurahan.');
    } finally {
      setLoadingWilayah(false);
    }
  };

  // MEMILIH DESA
  const handleDesaChange = (id: string) => {
    setDesaId(id);
    setWilayahChanged(true);
  };

  // UPDATE FIELD KE BACKEND
  const updateField = async (
    field: keyof FieldMapType,
    overrideValue?: string,
    showSuccess: boolean = true
  ): Promise<boolean> => {
    const dbField = fieldMap[field];
    const fieldValue = overrideValue ?? biodata[dbField];

    if (!biodata.id) {
      showMessage('Error', 'User ID tidak ditemukan.');
      return false;
    }

    try {
      const token = await AsyncStorage.getItem('token');

      const response = await fetch(
        `${API_BASE_URL}/api/user/${biodata.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },
          body: JSON.stringify({
            [dbField]: fieldValue,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (showSuccess) {
          showMessage(
            'Gagal',
            data.error || 'Gagal memperbarui data.'
          );
        }

        return false;
      }

      const userString = await AsyncStorage.getItem('user');

      if (userString) {
        const user = JSON.parse(userString);
        user[dbField] = fieldValue;

        await AsyncStorage.setItem(
          'user',
          JSON.stringify(user)
        );
      }

      console.log(`Berhasil update ${dbField}:`, fieldValue);

      if (showSuccess) {
        showMessage('Sukses', 'Data berhasil diperbarui.');
      }

      return true;
    } catch (error: any) {
      console.error('Update error:', error);

      if (showSuccess) {
        showMessage(
          'Error',
          error.message || 'Terjadi kesalahan.'
        );
      }

      return false;
    }
  };

  // SIMPAN DOMISILI
  const saveDomisili = async (
    showSuccess: boolean = true
  ): Promise<boolean> => {
    if (
      !provinsiId ||
      !kabupatenId ||
      !kecamatanId ||
      !desaId
    ) {
      if (showSuccess) {
        showMessage(
          'Peringatan',
          'Silakan lengkapi pilihan provinsi, kabupaten/kota, kecamatan, dan desa/kelurahan.'
        );
      }

      return false;
    }

    const provinsi = provinsiList.find(
      (item) => item.id === provinsiId
    )?.name;

    const kabupaten = kabupatenList.find(
      (item) => item.id === kabupatenId
    )?.name;

    const kecamatan = kecamatanList.find(
      (item) => item.id === kecamatanId
    )?.name;

    const desa = desaList.find(
      (item) => item.id === desaId
    )?.name;

    if (!provinsi || !kabupaten || !kecamatan || !desa) {
      if (showSuccess) {
        showMessage(
          'Error',
          'Data wilayah tidak lengkap. Silakan pilih ulang.'
        );
      }

      return false;
    }

    const domisiliBaru =
      `${desa}, ${kecamatan}, ${kabupaten}, ${provinsi}`;

    const success = await updateField(
      'domisili',
      domisiliBaru,
      false
    );

    if (success) {
      setBiodata((prev) => ({
        ...prev,
        domisili: domisiliBaru,
      }));

      setWilayahChanged(false);

      if (showSuccess) {
        showMessage(
          'Sukses',
          'Domisili berhasil diperbarui.'
        );
      }
    } else if (showSuccess) {
      showMessage('Gagal', 'Domisili gagal diperbarui.');
    }

    return success;
  };

  // HANDLE INPUT
  const handleInputChange = <K extends keyof BiodataType>(
    field: K,
    value: BiodataType[K]
  ): void => {
    setBiodata((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // SIMPAN OTOMATIS SAAT FIELD SELESAI DIEDIT
  const handleFieldSubmit = (
    field: keyof FieldMapType
  ): void => {
    if (field === 'domisili') return;

    if (biodata.id && biodata[fieldMap[field]]) {
      updateField(field);
    }
  };

  // LABEL JENIS KELAMIN
  const getJenisKelaminLabel = (): string => {
    switch (biodata.jenis_kelamin) {
      case 'L':
        return 'Laki-laki';
      case 'P':
        return 'Perempuan';
      default:
        return 'Pilih Jenis Kelamin';
    }
  };

  // SIMPAN SEMUA PERUBAHAN
  const handleSaveAll = async () => {
    if (isSaving) return;

    try {
      setIsSaving(true);

      let allSuccess = true;

      if (biodata.nama.trim()) {
        const success = await updateField(
          'nama',
          undefined,
          false
        );
        if (!success) allSuccess = false;
      }

      if (biodata.tanggal_lahir) {
        const success = await updateField(
          'tanggal_lahir',
          undefined,
          false
        );
        if (!success) allSuccess = false;
      }

      if (biodata.jenis_kelamin) {
        const success = await updateField(
          'jenis_kelamin',
          undefined,
          false
        );
        if (!success) allSuccess = false;
      }

      if (wilayahChanged) {
        const success = await saveDomisili(false);
        if (!success) allSuccess = false;
      }

      if (allSuccess) {
        showMessage(
          'Sukses',
          'Semua perubahan berhasil disimpan.'
        );
      } else {
        showMessage(
          'Perhatian',
          'Sebagian data gagal disimpan. Silakan periksa kembali.'
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  // LOGOUT
  const handleLogout = async (): Promise<void> => {
    let confirmed = false;

    if (Platform.OS === 'web') {
      confirmed = window.confirm(
        'Apakah Anda yakin ingin keluar dari akun?'
      );
    } else {
      confirmed = await new Promise<boolean>((resolve) => {
        Alert.alert(
          'Konfirmasi Keluar',
          'Apakah Anda yakin ingin keluar dari akun?',
          [
            {
              text: 'Batal',
              style: 'cancel',
              onPress: () => resolve(false),
            },
            {
              text: 'Keluar',
              style: 'destructive',
              onPress: () => resolve(true),
            },
          ],
          {
            cancelable: true,
            onDismiss: () => resolve(false),
          }
        );
      });
    }

    if (!confirmed) return;

    try {
      await AsyncStorage.multiRemove([
        'user',
        'token',
        'user_id',
      ]);

      setBiodata({
        id: null,
        nama: '',
        tanggal_lahir: '',
        jenis_kelamin: '',
        email: '',
        domisili: '',
      });

      if (Platform.OS === 'web') {
        window.alert('Anda berhasil keluar dari akun.');
      } else {
        Alert.alert(
          'Berhasil Keluar',
          'Anda berhasil keluar dari akun.'
        );
      }

      router.replace('/(tabs)');
    } catch (error) {
      console.error('Logout error:', error);
      showMessage('Error', 'Gagal keluar dari akun.');
    }
  };

  // LOADING
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>
          Memuat data...
        </Text>
      </View>
    );
  }

  // BELUM LOGIN
  if (!biodata.id) {
    return (
      <View style={styles.loginContainer}>
        <View style={styles.loginCard}>
          <Text style={styles.loginTitle}>
            Anda Belum Login
          </Text>

          <Text style={styles.loginText}>
            Silakan login terlebih dahulu untuk mengakses biodata diri.
          </Text>
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.replace('/(tabs)')}
          >
            <Text style={styles.primaryButtonText}>
              Kembali ke Beranda
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            Biodata Diri
          </Text>

          <View style={styles.headerLine} />

          <Text style={styles.welcomeText}>
            Halo,{' '}
            <Text style={styles.userName}>
              {biodata.nama?.split(' ')[0] || 'Pengguna'}
            </Text>
            !
          </Text>
        </View>

        {/* FORM BIODATA */}
        <View style={styles.card}>
          {/* NAMA */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              <Text style={styles.labelBold}>
                Nama Lengkap:
              </Text>
            </Text>

            <TextInput
              style={styles.input}
              value={biodata.nama}
              onChangeText={(value) =>
                handleInputChange('nama', value)
              }
              onBlur={() => handleFieldSubmit('nama')}
              placeholder="Masukkan Nama Lengkap"
              placeholderTextColor="#999"
            />
          </View>

          {/* TANGGAL LAHIR */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              <Text style={styles.labelBold}>
                Tanggal Lahir:
              </Text>
            </Text>

            <TextInput
              style={styles.input}
              value={biodata.tanggal_lahir}
              onChangeText={(value) =>
                handleInputChange('tanggal_lahir', value)
              }
              onSubmitEditing={() =>
                handleFieldSubmit('tanggal_lahir')
              }
              onBlur={() =>
                handleFieldSubmit('tanggal_lahir')
              }
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#999"
            />
          </View>

          {/* JENIS KELAMIN */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              <Text style={styles.labelBold}>
                Jenis Kelamin:
              </Text>
            </Text>

            <ModalSelector
              data={jenisKelaminOptions}
              initValue={getJenisKelaminLabel()}
              supportedOrientations={['portrait']}
              accessible={true}
              onChange={(option: OptionType) => {
                handleInputChange(
                  'jenis_kelamin',
                  option.value
                );

                if (option.value !== biodata.jenis_kelamin) {
                  updateField(
                    'jenis_kelamin',
                    option.value
                  );
                }
              }}
              cancelText="Batal"
              optionTextStyle={styles.optionText}
              selectedItemTextStyle={styles.selectedOption}
              cancelStyle={styles.cancelButton}
              cancelTextStyle={styles.cancelText}
              overlayStyle={styles.modalOverlay}
            >
              <View style={styles.selectField}>
                <Text
                  style={[
                    styles.selectText,
                    biodata.jenis_kelamin
                      ? styles.selectedValue
                      : {},
                  ]}
                >
                  {getJenisKelaminLabel()}
                </Text>
              </View>
            </ModalSelector>
          </View>

          {/* EMAIL */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              <Text style={styles.labelBold}>
                Email:
              </Text>
            </Text>

            <View style={styles.emailContainer}>
              <Text style={styles.emailText}>
                {biodata.email}
              </Text>

              <Text style={styles.verifiedBadge}>
                ✓
              </Text>
            </View>
          </View>

          {/* DOMISILI */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              <Text style={styles.labelBold}>
                Domisili:
              </Text>
            </Text>

            {/* PROVINSI */}
            <Text style={styles.wilayahLabel}>
              Provinsi
            </Text>

            <View style={styles.wilayahPicker}>
              <Picker
                selectedValue={provinsiId}
                onValueChange={handleProvinsiChange}
              >
                <Picker.Item
                  label="Pilih Provinsi"
                  value=""
                />

                {provinsiList.map((item) => (
                  <Picker.Item
                    key={item.id}
                    label={item.name}
                    value={item.id}
                  />
                ))}
              </Picker>
            </View>

            {/* KABUPATEN/KOTA */}
            <Text style={styles.wilayahLabel}>
              Kabupaten/Kota
            </Text>

            <View
              style={[
                styles.wilayahPicker,
                !provinsiId && styles.disabledPicker,
              ]}
            >
              <Picker
                selectedValue={kabupatenId}
                onValueChange={handleKabupatenChange}
                enabled={!!provinsiId}
              >
                <Picker.Item
                  label="Pilih Kabupaten/Kota"
                  value=""
                />

                {kabupatenList.map((item) => (
                  <Picker.Item
                    key={item.id}
                    label={item.name}
                    value={item.id}
                  />
                ))}
              </Picker>
            </View>

            {/* KECAMATAN */}
            <Text style={styles.wilayahLabel}>
              Kecamatan
            </Text>

            <View
              style={[
                styles.wilayahPicker,
                !kabupatenId && styles.disabledPicker,
              ]}
            >
              <Picker
                selectedValue={kecamatanId}
                onValueChange={handleKecamatanChange}
                enabled={!!kabupatenId}
              >
                <Picker.Item
                  label="Pilih Kecamatan"
                  value=""
                />

                {kecamatanList.map((item) => (
                  <Picker.Item
                    key={item.id}
                    label={item.name}
                    value={item.id}
                  />
                ))}
              </Picker>
            </View>

            {/* DESA/KELURAHAN */}
            <Text style={styles.wilayahLabel}>
              Desa/Kelurahan
            </Text>

            <View
              style={[
                styles.wilayahPicker,
                !kecamatanId && styles.disabledPicker,
              ]}
            >
              <Picker
                selectedValue={desaId}
                onValueChange={handleDesaChange}
                enabled={!!kecamatanId}
              >
                <Picker.Item
                  label="Pilih Desa/Kelurahan"
                  value=""
                />

                {desaList.map((item) => (
                  <Picker.Item
                    key={item.id}
                    label={item.name}
                    value={item.id}
                  />
                ))}
              </Picker>
            </View>

            {loadingWilayah && (
              <Text style={styles.wilayahLoading}>
                Memuat data wilayah...
              </Text>
            )}

            <Text style={styles.wilayahHint}>
              Pilih wilayah secara berurutan dari provinsi hingga desa/kelurahan.
            </Text>
          </View>

          {/* TOMBOL AKSI */}
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[
                styles.saveButton,
                isSaving && styles.disabledButton,
              ]}
              onPress={handleSaveAll}
              disabled={isSaving}
            >
              <Text style={styles.saveButtonText}>
                {isSaving
                  ? 'Menyimpan...'
                  : 'Simpan Semua Perubahan'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Text style={styles.logoutButtonText}>
                Keluar dari Akun
              </Text>
            </TouchableOpacity>
          </View>

          {/* INFORMASI */}
          <View style={styles.infoContainer}>
            <Text style={styles.infoTitle}>
              Informasi:
            </Text>

            <Text style={styles.infoText}>
              • Data nama dan tanggal lahir dapat disimpan saat keluar dari field.
            </Text>

            <Text style={styles.infoText}>
              • Email tidak dapat diubah.
            </Text>

            <Text style={styles.infoText}>
              • Pilih wilayah secara berurutan untuk mengubah domisili.
            </Text>

            <Text style={styles.infoText}>
              • Klik tombol Simpan Semua Perubahan untuk menyimpan perubahan.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  container: {
    flex: 1,
    backgroundColor: '#e8eaf6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  loginCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 24,
    marginBottom: 20,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  loginTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  loginText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  header: {
    padding: 20,
    paddingBottom: 15,
    backgroundColor: '#2c3e50',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 5,
  },
  headerLine: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginVertical: 10,
  },
  welcomeText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  userName: {
    fontWeight: 'bold',
    color: 'white',
  },
  card: {
    backgroundColor: '#ffffff',
    margin: 16,
    marginTop: -10,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  fieldGroup: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 8,
  },
  labelBold: {
    fontSize: 16,
    color: '#2c3e50',
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#222',
    marginLeft: 10,
  },
  selectField: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    marginLeft: 10,
    backgroundColor: '#ffffff',
  },
  selectText: {
    fontSize: 16,
    color: '#999',
  },
  selectedValue: {
    color: '#222',
  },
  optionText: {
    fontSize: 16,
    color: '#2c3e50',
    paddingVertical: 12,
  },
  selectedOption: {
    fontWeight: 'bold',
    color: '#3498db',
  },
  cancelButton: {
    backgroundColor: '#f8f8f8',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  cancelText: {
    fontSize: 16,
    color: '#e74c3c',
    textAlign: 'center',
  },
  modalOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  emailContainer: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    marginLeft: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emailText: {
    fontSize: 16,
    color: '#666',
    flex: 1,
  },
  verifiedBadge: {
    color: '#27ae60',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 10,
  },
  buttonGroup: {
    marginTop: 20,
    gap: 10,
  },
  primaryButton: {
    backgroundColor: '#2c3e50',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#3498db',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
  },
  secondaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#315559',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  logoutButton: {
    backgroundColor: '#900603',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    marginTop: 25,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    lineHeight: 20,
  },
  wilayahLabel: {
    fontSize: 14,
    color: '#555',
    marginLeft: 10,
    marginBottom: 5,
    marginTop: 5,
    fontWeight: '500',
  },
  wilayahPicker: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    marginLeft: 10,
    marginBottom: 12,
    overflow: 'hidden',
  },
  disabledPicker: {
    backgroundColor: '#f0f0f0',
    opacity: 0.6,
  },
  wilayahLoading: {
    fontSize: 12,
    color: '#3498db',
    marginLeft: 10,
    marginTop: 5,
  },
  domisiliInfo: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    padding: 12,
    marginLeft: 10,
    marginTop: 8,
  },
  domisiliInfoTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 5,
  },
  domisiliPreview: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
  },
  wilayahHint: {
    fontSize: 12,
    color: '#888',
    marginLeft: 10,
    marginTop: 8,
    lineHeight: 18,
  },
});

export default BiodataDiri;
