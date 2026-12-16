import { createConnection } from '../database/db.js';

export default async function userRoutes(fastify, opts) {
  
  // Update user
  fastify.put('/user/:id', async (request, reply) => {
    const { id } = request.params;
    const fields = request.body;

    if (!fields || Object.keys(fields).length === 0) {
      return reply.status(400).send({ error: 'Tidak ada data untuk diupdate' });
    }

    const connection = await createConnection();
    
    try {
      const setClause = Object.keys(fields).map(f => `${f} = ?`).join(', ');
      const values = Object.values(fields);
      values.push(id);

      const sql = `UPDATE user SET ${setClause} WHERE id = ?`;
      const [result] = await connection.execute(sql, values);

      await connection.end();
      return { message: 'Update berhasil' };
    } catch (err) {
      console.error(err);
      await connection.end();
      return reply.status(500).send({ error: 'Gagal mengupdate user' });
    }
  });

  // Get user by ID (opsional)
  fastify.get('/user/:id', async (request, reply) => {
    const { id } = request.params;
    const connection = await createConnection();

    try {
      const [rows] = await connection.execute('SELECT * FROM user WHERE id = ?', [id]);
      await connection.end();
      if (rows.length === 0) return reply.status(404).send({ error: 'User tidak ditemukan' });
      return rows[0];
    } catch (err) {
      console.error(err);
      await connection.end();
      return reply.status(500).send({ error: 'Gagal mengambil data user' });
    }
  });
}
