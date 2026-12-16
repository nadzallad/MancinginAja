import { verifyToken } from "../middleware/auth.js";
import { createConnection } from "../database/db.js";

export default async function transaksiRoutes(fastify, opts) {

  // GET - Pemancingan yang sudah selesai dipesan
  fastify.get(
    "/finished",
    { preHandler: verifyToken },
    async (req, reply) => {

      const { userId } = req.user;

      if (!userId) {
        return reply.code(401).send({
          error: "Silakan login terlebih dahulu"
        });
      }

      const connection = await createConnection();

      try {
        const [rows] = await connection.execute(`
          SELECT DISTINCT
            pm.id_pemancingan,
            p.nama_pemancingan
          FROM pemesanan pm
          JOIN pemancingan p
            ON pm.id_pemancingan = p.id_pemancingan
          WHERE pm.id_user = ?
            AND pm.id_pemancingan IS NOT NULL
            AND pm.status_booking = 'aktif'
            AND pm.jadwal_booking IS NOT NULL
            AND DATE_ADD(
              pm.jadwal_booking,
              INTERVAL pm.durasi HOUR
            ) <= UTC_TIMESTAMP()
        `, [userId]);

        return rows;

      } catch (error) {
        fastify.log.error(error);

        return reply.code(500).send({
          error: "Gagal mengambil data pemesanan"
        });

      } finally {
        await connection.end();
      }
    }
  );


  // GET - Riwayat transaksi pengguna
  fastify.get("/:userId", async (req, reply) => {

    const { userId } = req.params;
    const connection = await createConnection();

    try {

      // Ambil data pemesanan beserta nama pemancingan
      const [pemesanan] = await connection.execute(`
        SELECT
          p.id_pemesanan AS id,
          p.id_pemancingan,
          pm.nama_pemancingan,
          p.nama,
          p.posisi_tempat,
          p.durasi,
          p.total_harga,
          p.metode_bayar,
          CONVERT_TZ(
            p.tanggal,
            '+07:00',
            '+00:00'
          ) AS tanggal,
          p.jadwal_booking,
          p.status_booking,

          DATE_ADD(
            p.jadwal_booking,
            INTERVAL p.durasi HOUR
          ) AS jadwal_selesai,

          CASE
            WHEN p.status_booking = 'dibatalkan'
              THEN 'dibatalkan'

            WHEN p.jadwal_booking IS NOT NULL
              AND DATE_ADD(
                p.jadwal_booking,
                INTERVAL p.durasi HOUR
              ) <= UTC_TIMESTAMP()
              THEN 'selesai'

            ELSE 'aktif'
          END AS status_transaksi

        FROM pemesanan p

        LEFT JOIN pemancingan pm
          ON p.id_pemancingan = pm.id_pemancingan

        WHERE p.id_user = ?

        ORDER BY p.tanggal DESC, p.id_pemesanan DESC
      `, [userId]);


      // Ambil detail alat yang disewa
      const [detail] = await connection.execute(`
        SELECT
          dp.id_pemesanan,
          a.nama_alat AS nama,
          dp.jumlah,
          dp.harga_satuan AS harga,
          dp.subtotal
        FROM detail_pemesanan dp
        JOIN alat a
          ON a.id_alat = dp.id_alat
        WHERE dp.id_pemesanan IN (
          SELECT id_pemesanan
          FROM pemesanan
          WHERE id_user = ?
        )
      `, [userId]);


      // Format hasil transaksi
      const result = pemesanan.map(trx => {

        const alatDisewa = detail
          .filter(d => d.id_pemesanan === trx.id)
          .map(d => ({
            nama: d.nama,
            jumlah: Number(d.jumlah),
            harga: Number(d.harga),
            subtotal: Number(d.subtotal),
            type: "alat"
          }));

        // Hitung total biaya alat
        const totalAlat = alatDisewa.reduce(
          (sum, alat) => sum + alat.subtotal,
          0
        );

        // Hitung harga booking tanpa biaya alat
        const hargaBooking = Math.max(
          0,
          Number(trx.total_harga) - totalAlat
        );

        return {
          id: trx.id,

          id_pemancingan: trx.id_pemancingan,

          nama_pemancingan:
            trx.nama_pemancingan ||
            "Pemancingan tidak tersedia",

          nama: trx.nama,
          posisi_tempat: trx.posisi_tempat,
          tanggal: trx.tanggal,
          jadwal_booking: trx.jadwal_booking,
          jadwal_selesai: trx.jadwal_selesai,
          durasi: Number(trx.durasi),

          status_booking: trx.status_transaksi,
          status_transaksi: trx.status_transaksi,

          metode_bayar: trx.metode_bayar,
          total_harga: Number(trx.total_harga),

          items: [
            {
              nama: `Booking ${trx.nama_pemancingan || "Tempat"} (${trx.posisi_tempat || "-"})`,
              harga: hargaBooking,
              jumlah: 1,
              subtotal: hargaBooking,
              type: "pemancingan"
            },

            ...alatDisewa
          ],

          type: "pemesanan"
        };
      });

      return result;

    } catch (error) {
      fastify.log.error(error);

      return reply.code(500).send({
        error: "Gagal mengambil riwayat transaksi"
      });

    } finally {
      await connection.end();
    }
  });


  // PATCH - Batalkan pesanan
  fastify.patch(
    "/:id/cancel",
    { preHandler: verifyToken },
    async (req, reply) => {

      const conn = await createConnection();

      try {
        await conn.beginTransaction();

        // Pembatalan hanya sebelum batas 1 jam
        const [result] = await conn.execute(`
          UPDATE pemesanan
          SET status_booking = 'dibatalkan'
          WHERE id_pemesanan = ?
            AND id_user = ?
            AND status_booking = 'aktif'
            AND jadwal_booking IS NOT NULL
            AND UTC_TIMESTAMP() < DATE_SUB(
              jadwal_booking,
              INTERVAL 1 HOUR
            )
        `, [
          req.params.id,
          req.user.userId
        ]);

        if (!result.affectedRows) {
          await conn.rollback();

          return reply.code(409).send({
            error: "Pesanan tidak dapat dibatalkan atau batas waktu telah lewat"
          });
        }

        // Kembalikan stok alat yang disewa
        await conn.execute(`
          UPDATE alat a
          JOIN (
            SELECT
              id_alat,
              SUM(jumlah) AS jumlah
            FROM detail_pemesanan
            WHERE id_pemesanan = ?
            GROUP BY id_alat
          ) d
            ON a.id_alat = d.id_alat

          SET a.stok = a.stok + d.jumlah
        `, [req.params.id]);

        await conn.commit();

        return {
          message: "Pesanan berhasil dibatalkan"
        };

      } catch (error) {
        await conn.rollback();
        fastify.log.error(error);

        return reply.code(500).send({
          error: "Gagal membatalkan pesanan"
        });

      } finally {
        await conn.end();
      }
    }
  );
}