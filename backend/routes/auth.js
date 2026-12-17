// Import bcrypt untuk hashing dan verifikasi password
import bcrypt from 'bcrypt';

// Import jsonwebtoken untuk membuat dan memverifikasi JWT
import jwt from 'jsonwebtoken';

// Import fungsi koneksi database
import { createConnection } from '../database/db.js';

// Secret key untuk JWT 
const JWT_SECRET = 'mancingin-aja-secret-key';

// Export fungsi authRoutes untuk mendaftarkan route auth ke Fastify
export default async function authRoutes(fastify, options) {

  // =========================
  // REGISTER USER
  // =========================
  // =========================
  // REGISTER USER
  // =========================
  fastify.post('/register', async (request, reply) => {
    const {
      nama,
      email,
      password,
      domisili,
      tanggal_lahir,
      jenis_kelamin
    } = request.body || {};

    let connection;

    try {
      // Validasi data wajib
      if (!nama || !email || !password) {
        return reply.status(400).send({
          error: 'Nama, email, dan password wajib diisi'
        });
      }

      // Normalisasi tanggal lahir
      const formattedDate = tanggal_lahir
        ? String(tanggal_lahir).slice(0, 10)
        : null;

      // Validasi format tanggal YYYY-MM-DD
      if (
        formattedDate &&
        !/^\d{4}-\d{2}-\d{2}$/.test(formattedDate)
      ) {
        return reply.status(400).send({
          error: 'Format tanggal lahir tidak valid'
        });
      }

      connection = await createConnection();

      // Cek email yang sudah terdaftar
      const [existing] = await connection.execute(
        'SELECT id FROM user WHERE email = ?',
        [email]
      );

      if (existing.length > 0) {
        return reply.status(400).send({
          error: 'Email sudah terdaftar'
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Simpan user
      const [result] = await connection.execute(
        `INSERT INTO user
      (nama, email, password, domisili, tanggal_lahir, jenis_kelamin)
      VALUES (?, ?, ?, ?, ?, ?)`,
        [
          nama.trim(),
          email.trim().toLowerCase(),
          hashedPassword,
          domisili || null,
          formattedDate,
          jenis_kelamin || null
        ]
      );

      // Buat JWT
      const token = jwt.sign(
        { userId: result.insertId },
        JWT_SECRET,
        { expiresIn: '3d' }
      );

      return reply.send({
        message: 'Registrasi berhasil',
        token,
        user: {
          id: result.insertId,
          nama,
          email,
          domisili: domisili || null,
          tanggal_lahir: formattedDate,
          jenis_kelamin: jenis_kelamin || null
        }
      });

    } catch (error) {
      console.error('Register error:', error);

      return reply.status(500).send({
        error: 'Internal server error',
        detail: error.message
      });

    } finally {
      if (connection) {
        await connection.end();
      }
    }
  });

  // =========================
  // LOGIN USER
  // =========================
  fastify.post('/login', async (request, reply) => {
    // Ambil email dan password dari request body
    const { email, password } = request.body;

    // Buat koneksi database
    const connection = await createConnection();

    try {
      // Cari user berdasarkan email
      const [users] = await connection.execute(
        'SELECT * FROM user WHERE email = ?',
        [email]
      );

      // Jika user tidak ditemukan
      if (users.length === 0) {
        return reply.status(401).send({ error: 'Email atau password salah' });
      }

      // Ambil data user
      const user = users[0];

      // Bandingkan password input dengan password hash di database
      const validPassword = await bcrypt.compare(password, user.password);

      // Jika password salah
      if (!validPassword) {
        return reply.status(401).send({ error: 'Email atau password salah' });
      }

      // Buat token JWT (tanpa expired khusus, default)
      const token = jwt.sign({ userId: user.id }, JWT_SECRET);

      // Kirim response login berhasil
      reply.send({
        message: 'Login berhasil',
        token,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          tanggal_lahir: user.tanggal_lahir,
          jenis_kelamin: user.jenis_kelamin,
          domisili: user.domisili
        }
      });

    } catch (error) {
      // Tangani error server
      console.error('Login error:', error);
      reply.status(500).send({ error: 'Internal server error' });
    } finally {
      // Tutup koneksi database
      await connection.end();
    }
  });


  // =========================
  // UPDATE PROFILE
  // =========================
  fastify.put('/profile', async (request, reply) => {
    // Ambil token dari header Authorization
    const token = request.headers.authorization?.replace('Bearer ', '');

    // Jika token tidak ada
    if (!token) {
      return reply.status(401).send({ error: 'Token required' });
    }

    try {
      // Verifikasi token dan ambil payload
      const decoded = jwt.verify(token, JWT_SECRET);

      // Ambil data profile dari body
      const { nama, tanggal_lahir, jenis_kelamin, domisili } = request.body;

      // Buat koneksi database
      const connection = await createConnection();

      // Update data user berdasarkan userId dari token
      await connection.execute(
        `UPDATE user SET 
         nama = ?, tanggal_lahir = ?, jenis_kelamin = ?, domisili = ?
         WHERE id = ?`,
        [nama, tanggal_lahir, jenis_kelamin, domisili, decoded.userId]
      );

      // Kirim response sukses
      reply.send({ message: 'Profile updated successfully' });

      // Tutup koneksi database
      await connection.end();

    } catch (error) {
      // Jika token invalid atau expired
      reply.status(401).send({ error: 'Invalid token' });
    }
  });


  // =========================
  // GET PROFILE
  // =========================
  fastify.get('/profile', async (request, reply) => {
    // Ambil token dari header Authorization
    const token = request.headers.authorization?.replace('Bearer ', '');

    // Jika token tidak ada
    if (!token) {
      return reply.status(401).send({ error: 'Token required' });
    }

    try {
      // Verifikasi token
      const decoded = jwt.verify(token, JWT_SECRET);

      // Buat koneksi database
      const connection = await createConnection();

      // Ambil data user berdasarkan userId
      const [users] = await connection.execute(
        'SELECT id, nama, email, tanggal_lahir, jenis_kelamin, domisili FROM user WHERE id = ?',
        [decoded.userId]
      );

      // Jika user tidak ditemukan
      if (users.length === 0) {
        return reply.status(404).send({ error: 'User not found' });
      }

      // Kirim data user
      reply.send(users[0]);

      // Tutup koneksi database
      await connection.end();

    } catch (error) {
      // Jika token tidak valid
      reply.status(401).send({ error: 'Invalid token' });
    }
  });
}
