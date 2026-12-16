import { createConnection } from '../database/db.js';

export default async function alatRoutes(fastify, options) {

  //Ambil data alat berdasarkan lokasi pemancingannya
  fastify.get('/:id_pemancingan', async (request, reply) => {
    const { id_pemancingan } = request.params;
    const conn = await createConnection();

    try {
      const [rows] = await conn.execute(
        `SELECT id_alat, nama_alat, image, satuan, harga, stok
         FROM alat
         WHERE lokasi_alat = ?`,
        [id_pemancingan]
      );

      reply.send(rows);
    } catch (error) {
      console.error('Get alat error:', error);
      reply.status(500).send({ error: 'Gagal mengambil data alat' });
    } finally {
      await conn.end();
    }
  });

}
