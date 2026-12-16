import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'db_mancing',
  timezone: 'Z'
};

export const createConnection = async () => {
  return mysql.createConnection(dbConfig);
};

// Initialize database dengan data sample
export const initDatabase = async () => {
  const connection = await createConnection();

  console.log('📊 Checking database tables...');

  const [existingPemancingan] = await connection.execute(
    'SELECT COUNT(*) as count FROM pemancingan'
  );

  if (existingPemancingan[0].count === 0) {
    console.log('📝 Inserting sample data...');

    // PEMANCINGAN
    await connection.execute(`
      INSERT INTO pemancingan (nama_pemancingan, harga_per_jam, lokasi, rating) VALUES
      ('Pemancingan Tirta Asri', 10000, 'Gegerkalong', 5),
      ('Pemancingan Sumber Alam', 15000, 'Kopo', 4),
      ('Pemancingan Aero', 12000, 'Kiara Condong', 5),
      ('Pemancingan Chacujo', 8000, 'Cicadas', 3)
    `);

    // ALAT (PAKAI stok + image)
    await connection.execute(`
      INSERT INTO alat (nama_alat, image, satuan, harga, stok, lokasi_alat) VALUES
      ('Joran Pancing Shimano', 'shimano.jpg', 'buah', 40000, 10, 1),
      ('Joran Pancing Daiwa', 'daiwa.jpg', 'buah', 45000, 8, 1),
      ('Kail Pancing', 'kail.jpg', 'buah', 10000, 50, 1),
      ('Umpan', 'umpan.jpg', 'pack', 40000, 100, 1),
      ('Topi', 'topi.jpg', 'buah', 10000, 15, 1),
      ('Karpet', 'karpet.jpg', 'buah', 20000, 10, 1)
    `);

    // KOMUNITAS
    await connection.execute(`
      INSERT INTO komunitas (nama_komun, jumlah_anggota, deskripsi_komun) VALUES
      ('Mancing Mania', 30, 'Komunitas pemancingan untuk berbagai kalangan'),
      ('Juragan Empang', 12, 'Tempat nongkrong para penguasa empang sejati'),
      ('Kail Ngabers', 17, 'Komunitas pancing paling hits se-Cimahi'),
      ('Strike Squad', 20, 'Pasukan pemancing paling solid dari Cibiru')
    `);

    console.log('✅ Sample data inserted successfully');
  } else {
    console.log('✅ Database already has data');
  }

  await connection.end();
};