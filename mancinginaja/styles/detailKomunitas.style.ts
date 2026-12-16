import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  // .detail-komunitas
  container: {
    flex: 1,
    backgroundColor: '#e8eaf6', // UPDATE: Background halaman baru
    padding: 20,
  },

  // .detail-card
  card: {
    backgroundColor: '#FFFFFF', // UPDATE: Warna kotak putih
    borderRadius: 20,
    padding: 25,
    marginTop: 20,
    marginBottom: 50,
    alignItems: 'center',

    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, // Disesuaikan biar elegan di atas putih
    shadowRadius: 10,
    elevation: 5,
  },

  // .detail-img
  image: {
    width: '100%',
    height: 250,
    borderRadius: 15,
    marginBottom: 20,
  },

  content: { 
    padding: 25,
  },

  // h2
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#283593', // UPDATE: Mengikuti warna tema biru tua
    marginVertical: 10,
    textAlign: 'center',
  },

  // .lokasi, .anggota
  info: {
    color: '#555',
    fontSize: 15,
    marginVertical: 2,
    textAlign: 'center',
  },

  // Judul Deskripsi
  descTitle: {
    marginTop: 15,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a237e', // Sedikit lebih gelap dari title
    alignSelf: 'flex-start',
  },

  // .deskripsi
  desc: {
    marginTop: 5,
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    textAlign: 'justify',
  },

  // .join-btn
  btn: {
    backgroundColor: '#283593', // UPDATE: Warna tombol utama
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    marginTop: 25,
    width: '100%',
    alignItems: 'center',
    
    // Shadow tombol
    shadowColor: '#1a237e',
    shadowOffset: { width: 2, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 0,
    elevation: 4,
  },

  btnDisabled: {
    backgroundColor: '#9fa8da', // Warna disabled (indigo muda)
    shadowOpacity: 0,
    elevation: 0,
  },

  btnText: {
    color: '#FFFFFF', // Teks putih biar kontras dengan tombol biru tua
    fontSize: 16,
    fontWeight: 'bold',
  },

  // WA Button
  waBtn: {
    backgroundColor: '#25D366', // Tetap hijau WA (Standar UX)
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    marginTop: 15,
    width: '100%',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },

  waText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },

  backBtn: {
    marginTop: 20,
    padding: 10,
  },

  backText: {
    color: '#283593', // UPDATE: Link warna biru tua
    textDecorationLine: 'underline',
  },
});