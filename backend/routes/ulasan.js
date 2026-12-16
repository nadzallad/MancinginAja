import { createConnection } from "../database/db.js";
import { verifyToken } from "../middleware/auth.js";

export default async function ulasanRoutes(fastify, options) {

  // GET - Ambil ulasan per tempat
  fastify.get("/", async (request, reply) => {
    const tempat = request.query.tempat;

    if (!tempat) {
      return reply.code(400).send({
        error: "Parameter tempat wajib diisi"
      });
    }

    const conn = await createConnection();

    try {
      const [rows] = await conn.execute(
        "SELECT * FROM ulasan WHERE tempat = ? ORDER BY id DESC",
        [tempat]
      );

      return rows;

    } catch (error) {
      fastify.log.error(error);

      return reply.code(500).send({
        error: "Gagal mengambil ulasan"
      });

    } finally {
      await conn.end();
    }
  });

  // POST - Tambah ulasan
  fastify.post(
    "/",
    { preHandler: verifyToken },
    async (request, reply) => {

      const { tempat, rating, comment } = request.body || {};
      const userId = request.user.userId;

      if (!userId) {
        return reply.code(401).send({
          error: "Silakan login terlebih dahulu"
        });
      }

      if (
        !tempat ||
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5 ||
        typeof comment !== "string" ||
        !comment.trim()
      ) {
        return reply.code(400).send({
          error: "Data ulasan tidak lengkap"
        });
      }

      const conn = await createConnection();

      try {

        // Cek apakah pengguna sudah menyelesaikan booking
        const [booking] = await conn.execute(`
          SELECT
            pm.id_pemesanan,
            pm.nama
          FROM pemesanan pm
          JOIN pemancingan p
            ON pm.id_pemancingan = p.id_pemancingan
          WHERE pm.id_user = ?
            AND p.nama_pemancingan = ?
            AND pm.status_booking = 'aktif'
            AND pm.jadwal_booking IS NOT NULL
            AND DATE_ADD(
              pm.jadwal_booking,
              INTERVAL pm.durasi HOUR
            ) <= UTC_TIMESTAMP()
          ORDER BY pm.jadwal_booking DESC
          LIMIT 1
        `, [userId, tempat]);

        if (booking.length === 0) {
          return reply.code(403).send({
            error: "Anda belum menyelesaikan pemesanan di tempat ini"
          });
        }

        // Ambil nama dari data pemesan
        const username = booking[0].nama || "Pengguna";

        // Simpan ulasan
        await conn.execute(`
          INSERT INTO ulasan
            (tempat, username, rating, comment)
          VALUES (?, ?, ?, ?)
        `, [
          tempat,
          username,
          rating,
          comment.trim()
        ]);

        // Ambil ulasan terbaru
        const [rows] = await conn.execute(`
          SELECT *
          FROM ulasan
          WHERE tempat = ?
          ORDER BY id DESC
        `, [tempat]);

        return reply.code(201).send(rows);

      } catch (error) {
        fastify.log.error(error);

        return reply.code(500).send({
          error: "Gagal menambahkan ulasan"
        });

      } finally {
        await conn.end();
      }
    }
  );
}