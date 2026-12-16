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
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { usePathname } from 'expo-router';
import { Feather } from '@expo/vector-icons';

const profileFoto = require('@/assets/images/profile.png');

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();

    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);

    // Toggle password visibility
    const [showPasswordLogin, setShowPasswordLogin] = useState(false);
    const [showPasswordRegister, setShowPasswordRegister] = useState(false);

    // Login fields
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Register fields
    const [registerData, setRegisterData] = useState({
        nama: '',
        email: '',
        password: '',
        tanggal_lahir: null as Date | null,
        jenis_kelamin: '' as 'L' | 'P' | '',
        domisili: '',
    });

    // Date picker state
    const [showDatePicker, setShowDatePicker] = useState(false);

    const [user, setUser] = useState<any>(null);
    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        loadUser();
    }, [pathname]);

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

    const handleLogout = async () => {
        try {
            await AsyncStorage.removeItem('user');
            await AsyncStorage.removeItem('token');
            setUser(null);
            setToken(null);
            Alert.alert('Sukses', 'Berhasil logout');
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

        // Untuk HP fisik dan perangkat lain yang mengakses lewat Wi-Fi
        return 'http://192.168.101.16:3000';
    };
    const API_BASE_URL = getApiBaseUrl();

    const submitLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Email dan password harus diisi');
            return;
        }
        try {
            const res = await fetch(`${API_BASE_URL}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.toLowerCase(), password }),
            });
            const text = await res.text();
            let data;
            try { data = JSON.parse(text); } catch (e) { Alert.alert('Error', 'Invalid response from server'); return; }
            if (!res.ok) { Alert.alert('Error', data.error || 'Login gagal'); return; }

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
            Alert.alert('Sukses', 'Login berhasil');
            router.replace('/(tabs)');
        } catch (error: any) {
            Alert.alert('Error', 'Gagal koneksi ke server: ' + error.message);
        }
    };

    const submitRegister = async () => {
        if (!registerData.nama.trim()) { Alert.alert('Error', 'Nama harus diisi'); return; }
        if (!registerData.email.trim()) { Alert.alert('Error', 'Email harus diisi'); return; }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(registerData.email)) { Alert.alert('Error', 'Format email tidak valid'); return; }
        if (!registerData.password) { Alert.alert('Error', 'Password harus diisi'); return; }
        if (registerData.password.length < 6) { Alert.alert('Error', 'Password minimal 6 karakter'); return; }

        if (registerData.tanggal_lahir) {
            const today = new Date();
            const birthDate = new Date(registerData.tanggal_lahir);
            let userAge = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) userAge--;
            if (userAge < 13) { Alert.alert('Error', 'Usia minimal 13 tahun'); return; }
        }

        if (registerData.jenis_kelamin && !['L', 'P'].includes(registerData.jenis_kelamin)) { Alert.alert('Error', 'Jenis kelamin harus L atau P'); return; }

        const formattedDate = registerData.tanggal_lahir ? registerData.tanggal_lahir.toISOString().split('T')[0] : null;
        try {
            const payload = {
                nama: registerData.nama.trim(),
                email: registerData.email.trim().toLowerCase(),
                password: registerData.password,
                domisili: registerData.domisili.trim() || null,
                tanggal_lahir: formattedDate,
                jenis_kelamin: registerData.jenis_kelamin || null,
            };
            const res = await fetch(`${API_BASE_URL}/api/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const text = await res.text();
            let data;
            try { data = JSON.parse(text); } catch (e) { Alert.alert('Error', 'Invalid response from server'); return; }
            if (!res.ok) { Alert.alert('Error', data.error || 'Registrasi gagal'); return; }
            if (data.user && data.user.id) {
                await AsyncStorage.setItem('user_id', data.user.id.toString());
                console.log('user_id disimpan dari register:', data.user.id.toString());
            }
            await AsyncStorage.setItem('user', JSON.stringify(data.user));
            await AsyncStorage.setItem('token', data.token);
            setUser(data.user);
            setToken(data.token);
            setShowRegister(false);
            setRegisterData({ nama: '', email: '', password: '', tanggal_lahir: null, jenis_kelamin: '', domisili: '' });
            Alert.alert('Sukses', 'Registrasi berhasil!');
            router.replace('/(tabs)');
        } catch (error: any) {
            Alert.alert('Error', 'Gagal koneksi ke server: ' + error.message);
        }
    };

    const updateRegisterField = (field: keyof typeof registerData, value: any) => setRegisterData(prev => ({ ...prev, [field]: value }));
    const onDateChange = (event: any, selectedDate?: Date) => { setShowDatePicker(Platform.OS === 'ios'); updateRegisterField('tanggal_lahir', selectedDate || new Date()); };
    const showDatepicker = () => setShowDatePicker(true);
    const formatDate = (date: Date | null) => !date ? 'Pilih tanggal lahir (opsional)' : date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const resetForms = () => { setEmail(''); setPassword(''); setRegisterData({ nama: '', email: '', password: '', tanggal_lahir: null, jenis_kelamin: '', domisili: '' }); };

    return (
        <View style={styles.container}>
            {/* TOP NAVBAR */}
            <View style={styles.navbar}>
                <Text style={styles.brand}>Mancingin Aja</Text>
                <View style={styles.right}>
                    {!user ? (
                        <TouchableOpacity style={styles.loginBtn} onPress={() => setShowLogin(true)}>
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
                            <TouchableOpacity style={styles.closeBtn} onPress={() => { setShowLogin(false); resetForms(); }}>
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
                                        style={{ position: 'absolute', right: 10, top: 15 }}
                                        onPress={() => setShowPasswordLogin(prev => !prev)}
                                    >
                                        <Feather name={showPasswordLogin ? 'eye-off' : 'eye'} size={20} color="#555" />
                                    </TouchableOpacity>
                                </View>
                                <TouchableOpacity style={styles.submitBtn} onPress={submitLogin}>
                                    <Text style={{ color: 'white', fontWeight: 'bold' }}>Masuk</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.switchAuth} onPress={() => { setShowLogin(false); setShowRegister(true); }}>
                                    <Text style={{ color: '#3498db', textAlign: 'center' }}>
                                        Belum punya akun? <Text style={{ fontWeight: 'bold' }}>Buat akun</Text>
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
                            <TouchableOpacity style={styles.closeBtn} onPress={() => { setShowRegister(false); resetForms(); }}>
                                <Text style={styles.closeText}>X</Text>
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
                            <View style={styles.form}>
                                <Text style={styles.requiredNote}>* Wajib diisi, lainnya opsional</Text>
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Nama Lengkap *</Text>
                                    <TextInput
                                        placeholder="Masukkan nama lengkap"
                                        style={styles.input}
                                        value={registerData.nama}
                                        onChangeText={text => updateRegisterField('nama', text)}
                                    />
                                </View>
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Email *</Text>
                                    <TextInput
                                        placeholder="contoh@email.com"
                                        style={styles.input}
                                        value={registerData.email}
                                        onChangeText={text => updateRegisterField('email', text)}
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
                                        onChangeText={text => updateRegisterField('password', text)}
                                    />
                                    <TouchableOpacity
                                        style={{ position: 'absolute', right: 10, top: 15 }}
                                        onPress={() => setShowPasswordRegister(prev => !prev)}
                                    >
                                        <Feather name={showPasswordRegister ? 'eye-off' : 'eye'} size={20} color="#555" />
                                    </TouchableOpacity>
                                </View>
                                {/* Tanggal lahir */}
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Tanggal Lahir (Opsional)</Text>
                                    <Pressable onPress={showDatepicker} style={styles.dateInput}>
                                        <Text style={registerData.tanggal_lahir ? styles.dateText : styles.datePlaceholder}>
                                            {formatDate(registerData.tanggal_lahir)}
                                        </Text>
                                    </Pressable>
                                </View>
                                {showDatePicker && (
                                    <DateTimePicker
                                        value={registerData.tanggal_lahir || new Date()}
                                        mode="date"
                                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                        onChange={onDateChange}
                                        maximumDate={new Date()}
                                    />
                                )}
                                {/* Jenis kelamin */}
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Jenis Kelamin (Opsional)</Text>
                                    <View style={styles.genderOptions}>
                                        <TouchableOpacity
                                            style={[styles.genderOption, registerData.jenis_kelamin === 'L' && styles.genderSelected]}
                                            onPress={() => updateRegisterField('jenis_kelamin', 'L')}
                                        >
                                            <Text style={[styles.genderText, registerData.jenis_kelamin === 'L' && styles.genderTextSelected]}>Laki-laki</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={[styles.genderOption, registerData.jenis_kelamin === 'P' && styles.genderSelected]}
                                            onPress={() => updateRegisterField('jenis_kelamin', 'P')}
                                        >
                                            <Text style={[styles.genderText, registerData.jenis_kelamin === 'P' && styles.genderTextSelected]}>Perempuan</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                                {/* Domisili */}
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>Domisili (Opsional)</Text>
                                    <TextInput
                                        placeholder="Kota tempat tinggal"
                                        style={styles.input}
                                        value={registerData.domisili}
                                        onChangeText={text => updateRegisterField('domisili', text)}
                                    />
                                </View>
                                <TouchableOpacity style={styles.submitBtn} onPress={submitRegister}>
                                    <Text style={{ color: 'white', fontWeight: 'bold' }}>Daftar</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.switchAuth} onPress={() => { setShowRegister(false); setShowLogin(true); }}>
                                    <Text style={{ color: '#3498db', textAlign: 'center' }}>
                                        Sudah punya akun? <Text style={{ fontWeight: 'bold' }}>Masuk</Text>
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
        backgroundColor: '#1a252f'
    },

    navbar: {
        paddingTop: 50,
        paddingBottom: 15,
        paddingHorizontal: 16,
        backgroundColor: '#1a252f',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'

    },

    brand: {
        color: 'white',
        fontSize: 22,
        fontWeight: 'bold'
    },

    right: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    loginBtn: { backgroundColor: '#3498db', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
    username: { color: 'white', fontSize: 14 },
    profileIcon: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: 'white' },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modal: { backgroundColor: 'white', borderRadius: 15, width: '90%', maxHeight: '85%', overflow: 'hidden' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
    modalTitle: { fontSize: 20, fontWeight: 'bold' },
    closeBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#f1f1f1', justifyContent: 'center', alignItems: 'center' },
    closeText: { color: '#333', fontWeight: 'bold', fontSize: 16 },
    scrollContent: { maxHeight: 500 },
    form: { padding: 20 },
    requiredNote: { color: '#3498db', fontSize: 12, marginBottom: 15, fontStyle: 'italic' },
    inputContainer: { marginBottom: 15 },
    inputLabel: { fontSize: 14, fontWeight: '600', marginBottom: 5, color: '#333' },
    input: { borderWidth: 1, borderColor: '#ddd', padding: 14, borderRadius: 8, backgroundColor: '#f8f9fa', fontSize: 14 },
    dateInput: { borderWidth: 1, borderColor: '#ddd', padding: 14, borderRadius: 8, backgroundColor: '#f8f9fa', justifyContent: 'center' },
    dateText: { fontSize: 14, color: '#333' },
    datePlaceholder: { fontSize: 14, color: '#999' },
    genderOptions: { flexDirection: 'row', gap: 10 },
    genderOption: { flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', alignItems: 'center', backgroundColor: '#f8f9fa' },
    genderSelected: { backgroundColor: '#3498db', borderColor: '#3498db' },
    genderText: { fontSize: 14, color: '#333' },
    genderTextSelected: { color: 'white', fontWeight: 'bold' },
    submitBtn: { backgroundColor: '#3498db', padding: 16, alignItems: 'center', borderRadius: 8, marginTop: 10 },
    switchAuth: { padding: 15, alignItems: 'center', marginTop: 10 },

});
