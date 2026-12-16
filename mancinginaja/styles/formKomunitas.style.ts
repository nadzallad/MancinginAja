import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  // .form-komunitas
  container: {
    flex: 1,
    backgroundColor: '#e8eaf6', // UPDATE: Background halaman
    padding: 20,
  },

  // .judul-form
  judul: {
    color: '#283593', // UPDATE: Biru tua agar kontras dengan bg halaman
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 30,
    marginTop: 30,
  },

  // .form-container
  formContainer: {
    backgroundColor: '#123456', // UPDATE: Sesuai request (Dark Blue/Navy)
    borderRadius: 20,
    padding: 30,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    gap: 20,

    // Box shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },

  // .form-card
  card: {
    gap: 8,
    marginBottom: 15,
  },

  // .form-card label
  label: {
    fontWeight: '600',
    fontSize: 16,
    color: '#FFFFFF', // UPDATE: Jadi Putih karena background form gelap
  },

  // .form-card input
  input: {
    borderWidth: 2,
    borderColor: '#3949ab', // Border biru indigo
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 15,
    fontSize: 15,
    backgroundColor: '#FFFFFF', // Input tetap putih biar bersih
    color: '#333',
  },

  // .form-card textarea
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },

  // Tombol Upload
  uploadBtn: {
    backgroundColor: '#1a237e', // Sedikit lebih terang dari bg form
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#5c6bc0', // Border lebih terang
    borderStyle: 'dashed',
    alignItems: 'center',
  },

  uploadText: {
    color: '#c5cae9', // Teks warna muda
    fontWeight: '600',
  },

  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginTop: 10,
    resizeMode: 'cover',
  },

  // .submit-btn
  submitBtn: {
    backgroundColor: '#283593', // UPDATE: Warna tombol utama
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 10,
    width: '100%',
    borderWidth: 1,     // Tambahan border putih tipis biar pop-up di bg gelap
    borderColor: '#fff',

    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 0,
    elevation: 4,
  },

  submitText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});