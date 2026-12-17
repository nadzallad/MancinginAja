
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Modal,
    TextInput,
    Image,
    Alert,
    Platform,
    ScrollView,
    Pressable,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, usePathname } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';

const profileFoto = require('@/assets/images/profile.png');

type WilayahOption = {
    id: string;
    name: string;
};

type DropdownType = 'provinsi' | 'kabupaten' | 'kecamatan' | 'desa' | null;

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();

    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);

    const [showPasswordLogin, setShowPasswordLogin] = useState(false);
    const [showPasswordRegister, setShowPasswordRegister] = useState(false);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [registerData, setRegisterData] = useState({
        nama: '',
        email: '',
        password: '',
        tanggal_lahir: null as Date | null,
        jenis_kelamin: '' as 'L' | 'P' | '',
        domisili: '',
    });

    const [showDatePicker, setShowDatePicker] = useState(false);

    const [provinces, setProvinces] = useState<WilayahOption[]>([]);
    const [regencies, setRegencies] = useState<WilayahOption[]>([]);
    const [districts, setDistricts] = useState<WilayahOption[]>([]);
    const [villages, setVillages] = useState<WilayahOption[]>([]);

    const [selectedProvince, setSelectedProvince] = useState<WilayahOption | null>(null);
    const [selectedRegency, setSelectedRegency] = useState<WilayahOption | null>(null);
    const [selectedDistrict, setSelectedDistrict] = useState<WilayahOption | null>(null);
    const [selectedVillage, setSelectedVillage] = useState<WilayahOption | null>(null);

    const [activeDropdown, setActiveDropdown] = useState<DropdownType>(null);
    const [loadingWilayah, setLoadingWilayah] = useState(false);

    const [user, setUser] = useState<any>(null);
    const [token, setToken] = useState<string | null>(null);

    const WILAYAH_API = 'https://www.emsifa.com/api-wilayah-indonesia/api';

    useEffect(() => {
        loadUser();
    }, [pathname]);

    useEffect(() => {
        loadProvinces();
    }, []);

    const loadUser = async () => {
        try {
            const u = await AsyncStorage.getItem('user');
            const t = await AsyncStorage.getItem('token');

            if (u && t) {
                setUser(JSON.parse(u));
                setToken(t);
            } else {
                setUser(null);
                setToken(null);
            }
        } catch (e) {
            console.error(e);
        }
    };

    // Menampilkan pesan di web maupun Expo.
    const showRegisterMessage = (title: string, message: string) => {
        if (Platform.OS === 'web') {
            window.alert(`${title}\n\n${message}`);
        } else {
            Alert.alert(title, message);
        }
    };

    // Mengambil data wilayah dari API.
    const fetchWilayah = async (url: string): Promise<WilayahOption[]> => {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Gagal mengambil data wilayah');
        }

        const data = await response.json();

        return data.map((item: any) => ({
            id: String(item.id),
            name: item.name,
        }));
    };

    const loadProvinces = async () => {
        try {
            setLoadingWilayah(true);
            const data = await fetchWilayah(`${WILAYAH_API}/provinces.json`);
            setProvinces(data);
        } catch (error) {
            console.error('Gagal memuat provinsi:', error);
        } finally {
            setLoadingWilayah(false);
        }
    };

    const loadRegencies = async (provinceId: string) => {
        try {
            setLoadingWilayah(true);
            const data = await fetchWilayah(
                `${WILAYAH_API}/regencies/${provinceId}.json`
            );
            setRegencies(data);
        } catch (error) {
            console.error('Gagal memuat kabupaten:', error);
            showRegisterMessage('Error', 'Gagal memuat data Kabupaten/Kota');
        } finally {
            setLoadingWilayah(false);
        }
    };

    const loadDistricts = async (regencyId: string) => {
        try {
            setLoadingWilayah(true);
            const data = await fetchWilayah(
                `${WILAYAH_API}/districts/${regencyId}.json`
            );
            setDistricts(data);
        } catch (error) {
            console.error('Gagal memuat kecamatan:', error);
            showRegisterMessage('Error', 'Gagal memuat data Kecamatan');
        } finally {
            setLoadingWilayah(false);
        }
    };

    const loadVillages = async (districtId: string) => {
        try {
            setLoadingWilayah(true);
            const data = await fetchWilayah(
                `${WILAYAH_API}/villages/${districtId}.json`
            );
            setVillages(data);
        } catch (error) {
            console.error('Gagal memuat desa:', error);
            showRegisterMessage('Error', 'Gagal memuat data Desa/Kelurahan');
        } finally {
            setLoadingWilayah(false);
        }
    };

    const resetRegisterRegion = () => {
        setSelectedProvince(null);
        setSelectedRegency(null);
        setSelectedDistrict(null);
        setSelectedVillage(null);

        setRegencies([]);
        setDistricts([]);
        setVillages([]);

        setActiveDropdown(null);
    };

    const handleSelectProvince = async (item: WilayahOption) => {
        setSelectedProvince(item);
        setSelectedRegency(null);
        setSelectedDistrict(null);
        setSelectedVillage(null);

        setRegencies([]);
        setDistricts([]);
        setVillages([]);

        updateRegisterField('domisili', '');
        setActiveDropdown(null);

        await loadRegencies(item.id);
    };

    const handleSelectRegency = async (item: WilayahOption) => {
        setSelectedRegency(item);
        setSelectedDistrict(null);
        setSelectedVillage(null);

        setDistricts([]);
        setVillages([]);

        updateRegisterField('domisili', '');
        setActiveDropdown(null);

        await loadDistricts(item.id);
    };

    const handleSelectDistrict = async (item: WilayahOption) => {
        setSelectedDistrict(item);
        setSelectedVillage(null);

        setVillages([]);

        updateRegisterField('domisili', '');
        setActiveDropdown(null);

        await loadVillages(item.id);
    };

    const handleSelectVillage = (item: WilayahOption) => {
        setSelectedVillage(item);
        setActiveDropdown(null);

        const domisili = [
            item.name,
            selectedDistrict?.name,
            selectedRegency?.name,
            selectedProvince?.name,
        ].filter(Boolean).join(', ');

        updateRegisterField('domisili', domisili);
    };

    const renderRegionDropdown = (
        type: Exclude<DropdownType, null>,
        label: string,
        value: string,
        placeholder: string,
        options: WilayahOption[],
        disabled: boolean,
        onSelect: (item: WilayahOption) => void
    ) => {
        const isOpen = activeDropdown === type;

        return (
            <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>{label}</Text>

                <TouchableOpacity
                    style={[
                        styles.dropdownInput,
                        disabled && styles.dropdownDisabled,
                    ]}
                    disabled={disabled}
                    onPress={() => {
                        setActiveDropdown(isOpen ? null : type);
                    }}
                >
                    <Text
                        style={[
                            styles.dropdownText,
                            !value && styles.dropdownPlaceholder,
                        ]}
                    >
                        {value || placeholder}
                    </Text>

                    <Feather
                        name={isOpen ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={disabled ? '#aaa' : '#555'}
                    />
                </TouchableOpacity>

                {isOpen && (
                    <View style={styles.dropdownList}>
                        {loadingWilayah ? (
                            <Text style={styles.dropdownEmpty}>
                                Memuat data...
                            </Text>
                        ) : options.length === 0 ? (
                            <Text style={styles.dropdownEmpty}>
                                Data tidak tersedia
                            </Text>
                        ) : (
                            <ScrollView
                                nestedScrollEnabled
                                keyboardShouldPersistTaps="handled"
                                style={{ maxHeight: 180 }}
                            >
                                {options.map((item) => (
                                    <TouchableOpacity
                                        key={item.id}
                                        style={styles.dropdownOption}
                                        onPress={() => onSelect(item)}
                                    >
                                        <Text style={styles.dropdownOptionText}>
                                            {item.name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        )}
                    </View>
                )}
            </View>
        );
    };

    const handleLogout = async () => {
        try {
            await AsyncStorage.removeItem('user');
            await AsyncStorage.removeItem('token');

            setUser(null);
            setToken(null);

            showRegisterMessage('Sukses', 'Berhasil logout');
            router.replace('/(tabs)');
        } catch (e) {
            console.error(e);
        }
    };

    const openProfile = () => {
        if (user) router.push('/(tabs)/biodata');
        else setShowLogin(true);
    };

    const getApiBaseUrl = () => {
        if (Platform.OS === 'web') {
            return 'http://localhost:3000';
        }

        return 'http://192.168.101.16:3000';
    };

    const API_BASE_URL = getApiBaseUrl();

    const submitLogin = async () => {
        if (!email || !password) {
            showRegisterMessage('Error', 'Email dan password harus diisi');
            return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email.toLowerCase(),
                    password,
                }),
            });

            const text = await res.text();
            let data;

            try {
                data = JSON.parse(text);
            } catch {
                showRegisterMessage('Error', 'Invalid response from server');
                return;
            }

            if (!res.ok) {
                showRegisterMessage('Error', data.error || 'Login gagal');
                return;
            }

            if (data.user && data.user.id) {
                await AsyncStorage.setItem('user_id', data.user.id.toString());
                console.log('user_id disimpan:', data.user.id.toString());
            }

            await AsyncStorage.setItem('user', JSON.stringify(data.user));
            await AsyncStorage.setItem('token', data.token);

            setUser(data.user);
            setToken(data.token);
            setShowLogin(false);

            setEmail('');
            setPassword('');

            showRegisterMessage('Sukses', 'Login berhasil');
            router.replace('/(tabs)');
        } catch (error: any) {
            console.error('Login error:', error);
            showRegisterMessage(
                'Error',
                'Gagal koneksi ke server: ' + error.message
            );
        }
    };

    const submitRegister = async () => {
        console.log('=== SUBMIT REGISTER DIPANGGIL ===');
        console.log('Data register:', registerData);

        if (!registerData.nama.trim()) {
            showRegisterMessage('Error', 'Nama harus diisi');
            return;
        }

        if (!registerData.email.trim()) {
            showRegisterMessage('Error', 'Email harus diisi');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(registerData.email)) {
            showRegisterMessage('Error', 'Format email tidak valid');
            return;
        }

        if (!registerData.password) {
            showRegisterMessage('Error', 'Password harus diisi');
            return;
        }

        if (registerData.password.length < 6) {
            showRegisterMessage('Error', 'Password minimal 6 karakter');
            return;
        }

        if (registerData.tanggal_lahir) {
            const today = new Date();
            const birthDate = new Date(registerData.tanggal_lahir);

            let userAge = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();

            if (
                monthDiff < 0 ||
                (monthDiff === 0 && today.getDate() < birthDate.getDate())
            ) {
                userAge--;
            }

            if (userAge < 13) {
                showRegisterMessage('Error', 'Usia minimal 13 tahun');
                return;
            }
        }

        if (
            registerData.jenis_kelamin &&
            !['L', 'P'].includes(registerData.jenis_kelamin)
        ) {
            showRegisterMessage('Error', 'Jenis kelamin harus L atau P');
            return;
        }

        const hasAnyRegion = Boolean(
            selectedProvince ||
            selectedRegency ||
            selectedDistrict ||
            selectedVillage
        );

        const hasCompleteRegion = Boolean(
            selectedProvince &&
            selectedRegency &&
            selectedDistrict &&
            selectedVillage
        );

        if (hasAnyRegion && !hasCompleteRegion) {
            showRegisterMessage(
                'Error',
                'Lengkapi pilihan Provinsi, Kabupaten/Kota, Kecamatan, dan Desa/Kelurahan.'
            );
            return;
        }

        const formattedDate = registerData.tanggal_lahir
            ? formatDateInput(registerData.tanggal_lahir)
            : null;

        const domisili = hasCompleteRegion
            ? [
                selectedVillage!.name,
                selectedDistrict!.name,
                selectedRegency!.name,
                selectedProvince!.name,
            ].join(', ')
            : null;

        const payload = {
            nama: registerData.nama.trim(),
            email: registerData.email.trim().toLowerCase(),
            password: registerData.password,
            domisili,
            tanggal_lahir: formattedDate,
            jenis_kelamin: registerData.jenis_kelamin || null,
        };

        console.log('Payload register:', payload);
        console.log('URL register:', `${API_BASE_URL}/api/register`);

        try {
            const res = await fetch(`${API_BASE_URL}/api/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            console.log('Status register:', res.status);

            const text = await res.text();
            console.log('Response register:', text);

            let data;

            try {
                data = JSON.parse(text);
            } catch {
                showRegisterMessage(
                    'Error',
                    'Respons server tidak valid: ' + text
                );
                return;
            }

            if (!res.ok) {
                showRegisterMessage(
                    'Registrasi gagal',
                    data.error || data.detail || 'Terjadi kesalahan pada server'
                );
                return;
            }

            if (data.user && data.user.id) {
                await AsyncStorage.setItem(
                    'user_id',
                    data.user.id.toString()
                );
                console.log(
                    'user_id disimpan dari register:',
                    data.user.id.toString()
                );
            }

            await AsyncStorage.setItem('user', JSON.stringify(data.user));
            await AsyncStorage.setItem('token', data.token);

            setUser(data.user);
            setToken(data.token);
            setShowRegister(false);

            resetForms();

            showRegisterMessage('Sukses', 'Registrasi berhasil!');
            router.replace('/(tabs)');

        } catch (error: any) {
            console.error('Register error:', error);

            showRegisterMessage(
                'Gagal koneksi',
                error.message || 'Tidak dapat terhubung ke server'
            );
        }
    };

    const updateRegisterField = (
        field: keyof typeof registerData,
        value: any
    ) => {
        setRegisterData(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    const onDateChange = (event: any, selectedDate?: Date) => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }

        if (event.type === 'dismissed') {
            return;
        }

        if (selectedDate) {
            updateRegisterField('tanggal_lahir', selectedDate);
        }
    };

    const showDatepicker = () => {
        setShowDatePicker(true);
    };

    const formatDate = (date: Date | null) =>
        !date
            ? 'Pilih tanggal lahir (opsional)'
            : date.toLocaleDateString('id-ID', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
            });

    const formatDateInput = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const resetForms = () => {
        setEmail('');
        setPassword('');

        setRegisterData({
            nama: '',
            email: '',
            password: '',
            tanggal_lahir: null,
            jenis_kelamin: '',
            domisili: '',
        });

        resetRegisterRegion();
        setShowDatePicker(false);
    };

    return (
        <View style={styles.container}>
            {/* TOP NAVBAR */}
            <View style={styles.navbar}>
                <Text style={styles.brand}>Mancingin Aja</Text>

                <View style={styles.right}>
                    {!user ? (
                        <TouchableOpacity
                            style={styles.loginBtn}
                            onPress={() => setShowLogin(true)}
                        >
                            <Text style={{ color: 'white' }}>Masuk</Text>
                        </TouchableOpacity>
                    ) : (
                        <Text style={styles.username}>Hi, {user.nama}!</Text>
                    )}

                    <TouchableOpacity onPress={openProfile}>
                        <Image source={profileFoto} style={styles.profileIcon} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* LOGIN MODAL */}
            <Modal visible={showLogin} transparent animationType="fade">
                <View style={styles.overlay}>
                    <View style={styles.modal}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Masuk</Text>

                            <TouchableOpacity
                                style={styles.closeBtn}
                                onPress={() => {
                                    setShowLogin(false);
                                    resetForms();
                                }}
                            >
                                <Text style={styles.closeText}>X</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.scrollContent}>
                            <View style={styles.form}>
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Email *</Text>

                                    <TextInput
                                        placeholder="contoh@email.com"
                                        style={styles.input}
                                        value={email}
                                        onChangeText={setEmail}
                                        autoCapitalize="none"
                                        keyboardType="email-address"
                                    />
                                </View>

                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Password *</Text>

                                    <TextInput
                                        placeholder="Minimal 6 karakter"
                                        style={styles.input}
                                        secureTextEntry={!showPasswordLogin}
                                        value={password}
                                        onChangeText={setPassword}
                                    />

                                    <TouchableOpacity
                                        style={{
                                            position: 'absolute',
                                            right: 10,
                                            top: 15,
                                        }}
                                        onPress={() => setShowPasswordLogin(prev => !prev)}
                                    >
                                        <Feather
                                            name={showPasswordLogin ? 'eye-off' : 'eye'}
                                            size={20}
                                            color="#555"
                                        />
                                    </TouchableOpacity>
                                </View>

                                <TouchableOpacity
                                    style={styles.submitBtn}
                                    onPress={submitLogin}
                                >
                                    <Text style={{ color: 'white', fontWeight: 'bold' }}>
                                        Masuk
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.switchAuth}
                                    onPress={() => {
                                        setShowLogin(false);
                                        setShowRegister(true);
                                    }}
                                >
                                    <Text style={{ color: '#3498db', textAlign: 'center' }}>
                                        Belum punya akun?{' '}
                                        <Text style={{ fontWeight: 'bold' }}>
                                            Buat akun
                                        </Text>
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* REGISTER MODAL */}
            <Modal visible={showRegister} transparent animationType="fade">
                <View style={styles.overlay}>
                    <View style={styles.modal}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Buat Akun Baru</Text>

                            <TouchableOpacity
                                style={styles.closeBtn}
                                onPress={() => {
                                    setShowRegister(false);
                                    resetForms();
                                }}
                            >
                                <Text style={styles.closeText}>X</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            style={styles.scrollContent}
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                        >
                            <View style={styles.form}>
                                <Text style={styles.requiredNote}>
                                    * Wajib diisi, lainnya opsional
                                </Text>

                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Nama Lengkap *</Text>

                                    <TextInput
                                        placeholder="Masukkan nama lengkap"
                                        style={styles.input}
                                        value={registerData.nama}
                                        onChangeText={text =>
                                            updateRegisterField('nama', text)
                                        }
                                    />
                                </View>

                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Email *</Text>

                                    <TextInput
                                        placeholder="contoh@email.com"
                                        style={styles.input}
                                        value={registerData.email}
                                        onChangeText={text =>
                                            updateRegisterField('email', text)
                                        }
                                        autoCapitalize="none"
                                        keyboardType="email-address"
                                    />
                                </View>

                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Password *</Text>

                                    <TextInput
                                        placeholder="Minimal 6 karakter"
                                        style={styles.input}
                                        secureTextEntry={!showPasswordRegister}
                                        value={registerData.password}
                                        onChangeText={text =>
                                            updateRegisterField('password', text)
                                        }
                                    />

                                    <TouchableOpacity
                                        style={{
                                            position: 'absolute',
                                            right: 10,
                                            top: 15,
                                        }}
                                        onPress={() =>
                                            setShowPasswordRegister(prev => !prev)
                                        }
                                    >
                                        <Feather
                                            name={showPasswordRegister ? 'eye-off' : 'eye'}
                                            size={20}
                                            color="#555"
                                        />
                                    </TouchableOpacity>
                                </View>

                                {/* TANGGAL LAHIR */}
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>
                                        Tanggal Lahir (Opsional)
                                    </Text>

                                    {Platform.OS === 'web' ? (
                                        React.createElement('input', {
                                            type: 'date',
                                            value: registerData.tanggal_lahir
                                                ? formatDateInput(registerData.tanggal_lahir)
                                                : '',
                                            max: formatDateInput(new Date()),
                                            onChange: (event: any) => {
                                                const value = event.target.value;

                                                updateRegisterField(
                                                    'tanggal_lahir',
                                                    value
                                                        ? new Date(`${value}T00:00:00`)
                                                        : null
                                                );
                                            },
                                            style: {
                                                width: '100%',
                                                height: 48,
                                                padding: '0 12px',
                                                border: '1px solid #ddd',
                                                borderRadius: 8,
                                                backgroundColor: '#f8f9fa',
                                                fontSize: 14,
                                                color: '#333',
                                                boxSizing: 'border-box',
                                            },
                                        } as any)
                                    ) : (
                                        <>
                                            <Pressable
                                                onPress={showDatepicker}
                                                style={styles.dateInput}
                                            >
                                                <Text
                                                    style={
                                                        registerData.tanggal_lahir
                                                            ? styles.dateText
                                                            : styles.datePlaceholder
                                                    }
                                                >
                                                    {formatDate(registerData.tanggal_lahir)}
                                                </Text>

                                                <Feather
                                                    name="calendar"
                                                    size={18}
                                                    color="#555"
                                                />
                                            </Pressable>

                                            {showDatePicker && (
                                                <DateTimePicker
                                                    value={
                                                        registerData.tanggal_lahir || new Date()
                                                    }
                                                    mode="date"
                                                    display={
                                                        Platform.OS === 'ios'
                                                            ? 'spinner'
                                                            : 'default'
                                                    }
                                                    onChange={onDateChange}
                                                    maximumDate={new Date()}
                                                />
                                            )}
                                        </>
                                    )}
                                </View>

                                {/* JENIS KELAMIN */}
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>
                                        Jenis Kelamin (Opsional)
                                    </Text>

                                    <View style={styles.genderOptions}>
                                        <TouchableOpacity
                                            style={[
                                                styles.genderOption,
                                                registerData.jenis_kelamin === 'L' &&
                                                styles.genderSelected,
                                            ]}
                                            onPress={() =>
                                                updateRegisterField('jenis_kelamin', 'L')
                                            }
                                        >
                                            <Text
                                                style={[
                                                    styles.genderText,
                                                    registerData.jenis_kelamin === 'L' &&
                                                    styles.genderTextSelected,
                                                ]}
                                            >
                                                Laki-laki
                                            </Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={[
                                                styles.genderOption,
                                                registerData.jenis_kelamin === 'P' &&
                                                styles.genderSelected,
                                            ]}
                                            onPress={() =>
                                                updateRegisterField('jenis_kelamin', 'P')
                                            }
                                        >
                                            <Text
                                                style={[
                                                    styles.genderText,
                                                    registerData.jenis_kelamin === 'P' &&
                                                    styles.genderTextSelected,
                                                ]}
                                            >
                                                Perempuan
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                {/* DOMISILI */}
                                <View style={styles.regionSection}>
                                    <Text style={styles.inputLabel}>
                                        Domisili (Opsional)
                                    </Text>

                                    {renderRegionDropdown(
                                        'provinsi',
                                        'Provinsi',
                                        selectedProvince?.name || '',
                                        'Pilih Provinsi',
                                        provinces,
                                        false,
                                        handleSelectProvince
                                    )}

                                    {renderRegionDropdown(
                                        'kabupaten',
                                        'Kabupaten/Kota',
                                        selectedRegency?.name || '',
                                        'Pilih Kabupaten/Kota',
                                        regencies,
                                        !selectedProvince,
                                        handleSelectRegency
                                    )}

                                    {renderRegionDropdown(
                                        'kecamatan',
                                        'Kecamatan',
                                        selectedDistrict?.name || '',
                                        'Pilih Kecamatan',
                                        districts,
                                        !selectedRegency,
                                        handleSelectDistrict
                                    )}

                                    {renderRegionDropdown(
                                        'desa',
                                        'Desa/Kelurahan',
                                        selectedVillage?.name || '',
                                        'Pilih Desa/Kelurahan',
                                        villages,
                                        !selectedDistrict,
                                        handleSelectVillage
                                    )}
                                </View>

                                <TouchableOpacity
                                    style={styles.submitBtn}
                                    onPress={submitRegister}
                                >
                                    <Text style={{ color: 'white', fontWeight: 'bold' }}>
                                        Daftar
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.switchAuth}
                                    onPress={() => {
                                        setShowRegister(false);
                                        setShowLogin(true);
                                    }}
                                >
                                    <Text style={{ color: '#3498db', textAlign: 'center' }}>
                                        Sudah punya akun?{' '}
                                        <Text style={{ fontWeight: 'bold' }}>
                                            Masuk
                                        </Text>
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#1a252f',
    },

    navbar: {
        paddingTop: 50,
        paddingBottom: 15,
        paddingHorizontal: 16,
        backgroundColor: '#1a252f',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    brand: {
        color: 'white',
        fontSize: 22,
        fontWeight: 'bold',
    },

    right: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },

    loginBtn: {
        backgroundColor: '#3498db',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
    },

    username: {
        color: 'white',
        fontSize: 14,
    },

    profileIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: 'white',
    },

    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },

    modal: {
        backgroundColor: 'white',
        borderRadius: 15,
        width: '90%',
        maxHeight: '85%',
        overflow: 'hidden',
    },

    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },

    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },

    closeBtn: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#f1f1f1',
        justifyContent: 'center',
        alignItems: 'center',
    },

    closeText: {
        color: '#333',
        fontWeight: 'bold',
        fontSize: 16,
    },

    scrollContent: {
        maxHeight: 500,
    },

    form: {
        padding: 20,
    },

    requiredNote: {
        color: '#3498db',
        fontSize: 12,
        marginBottom: 15,
        fontStyle: 'italic',
    },

    inputContainer: {
        marginBottom: 15,
    },

    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 5,
        color: '#333',
    },

    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 14,
        borderRadius: 8,
        backgroundColor: '#f8f9fa',
        fontSize: 14,
    },

    dateInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 14,
        borderRadius: 8,
        backgroundColor: '#f8f9fa',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    dateText: {
        fontSize: 14,
        color: '#333',
    },

    datePlaceholder: {
        fontSize: 14,
        color: '#999',
    },

    genderOptions: {
        flexDirection: 'row',
        gap: 10,
    },

    genderOption: {
        flex: 1,
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
    },

    genderSelected: {
        backgroundColor: '#3498db',
        borderColor: '#3498db',
    },

    genderText: {
        fontSize: 14,
        color: '#333',
    },

    genderTextSelected: {
        color: 'white',
        fontWeight: 'bold',
    },

    regionSection: {
        marginBottom: 5,
    },

    dropdownInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 14,
        borderRadius: 8,
        backgroundColor: '#f8f9fa',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    dropdownDisabled: {
        backgroundColor: '#eeeeee',
    },

    dropdownText: {
        color: '#333',
        fontSize: 14,
        flex: 1,
    },

    dropdownPlaceholder: {
        color: '#999',
    },

    dropdownList: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        backgroundColor: 'white',
        marginTop: 5,
        overflow: 'hidden',
    },

    dropdownOption: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#eeeeee',
    },

    dropdownOptionText: {
        fontSize: 14,
        color: '#333',
    },

    dropdownEmpty: {
        padding: 14,
        color: '#888',
        fontSize: 13,
        textAlign: 'center',
    },

    submitBtn: {
        backgroundColor: '#3498db',
        padding: 16,
        alignItems: 'center',
        borderRadius: 8,
        marginTop: 10,
    },

    switchAuth: {
        padding: 15,
        alignItems: 'center',
        marginTop: 10,
    },
});
