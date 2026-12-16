import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  // .komunitas-page
  container: {
    flex: 1,
    backgroundColor: '#e8eaf6', // UPDATE: Background halaman
    paddingHorizontal: 20,
    paddingTop: 50,
  },

  // Judul halaman
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#283593', // UPDATE: Biru tua
    marginBottom: 20,
    textAlign: 'center',
  },

  // .buat-btn (Tombol Tambah)
  buatBtn: {
    backgroundColor: '#283593', // UPDATE: Tombol biru tua
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 30,
    
    // Shadow
    shadowColor: '#1a237e',
    shadowOffset: { width: 3, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 0,
    elevation: 5,
  },
  
  buatBtnText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },

  // .komunitas-container (List)
  listContainer: {
    gap: 25,
    paddingBottom: 100,
  },

  // .komunitas-card
  card: {
    backgroundColor: '#FFFFFF', // UPDATE: Warna kotak putih
    borderRadius: 10,
    overflow: 'hidden',
    
    // Shadow diperjelas karena putih ketemu background terang
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 10,
  },

  // .komunitas-img
  cardImage: {
    width: '100%',
    height: 150,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },

  // .komunitas-info
  cardContent: {
    padding: 15,
  },

  // h3
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a237e', // Judul card biru tua (hampir hitam)
    marginBottom: 5,
  },

  // .dot
  dot: {
    color: '#283593', // Dot biru tua
    fontSize: 22,
    fontWeight: 'bold',
  },

  // p
  cardText: {
    fontSize: 14,
    color: '#444',
    marginBottom: 3,
  },

  // .detail-btn
  detailBtn: {
    backgroundColor: '#283593', // UPDATE: Tombol detail biru tua
    paddingVertical: 6,
    paddingHorizontal: 15,
    borderRadius: 15,
    marginTop: 10,
    alignSelf: 'flex-start',
  },

  detailBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});