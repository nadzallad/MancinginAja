import { createConnection } from '../database/db.js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'mancingin-aja-secret-key';

export default async function hasilTangkapanRoutes(fastify, options) {

  // Tambah hasil tangkapan
  fastify.post('/tangkapan', async (request, reply) => {
    const token = request.headers.authorization?.replace('Bearer ', '');
    if (!token) return reply.status(401).send({ error: 'Token required' });

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const { jenis_ikan, berat, panjang, tanggal_tangkap, lokasi, keterangan } = request.body;

      const connection = await createConnection();

      // Pastikan user ada
      const [users] = await connection.execute(
        'SELECT id FROM user WHERE id = ?', [decoded.userId]
      );
      if (users.length === 0) {
        await connection.end();
        return reply.status(400).send({ error: 'User tidak ditemukan' });
      }

      // Insert data tangkapan
      await connection.execute(
        `INSERT INTO hasil_tangkapan 
          (id_user, jenis_ikan, berat, panjang, tanggal_tangkap, lokasi, keterangan, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
        [decoded.userId, jenis_ikan, berat || 0, panjang || null, tanggal_tangkap, lokasi || null, keterangan || null]
      );

      await connection.end();
      reply.send({ message: 'Data hasil tangkapan berhasil disimpan' });

    } catch (error) {
      console.error('Error menyimpan tangkapan:', error);
      reply.status(500).send({ error: 'Gagal menyimpan data', detail: error.message });
    }
  });

  // GET semua hasil tangkapan user
  fastify.get('/tangkapan', async (request, reply) => {
    const token = request.headers.authorization?.replace('Bearer ', '');
    if (!token) return reply.status(401).send({ error: 'Token required' });

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const connection = await createConnection();

      const [results] = await connection.execute(
        `SELECT id_tangkapan, jenis_ikan, berat, panjang, tanggal_tangkap, lokasi, keterangan, created_at
         FROM hasil_tangkapan 
         WHERE id_user = ? 
         ORDER BY created_at DESC`,
        [decoded.userId]
      );

      await connection.end();
      reply.send(results);

    } catch (error) {
      console.error('Error fetch tangkapan:', error);
      reply.status(500).send({ error: 'Gagal mengambil data', detail: error.message });
    }
  });
}
