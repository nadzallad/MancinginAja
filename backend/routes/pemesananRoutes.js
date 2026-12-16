// pemesananRoutes.js
import { createConnection } from "../database/db.js";
import { verifyToken } from "../middleware/auth.js";

export default async function pemesananRoutes(fastify) {
  fastify.post("/", { preHandler: verifyToken }, async (request, reply) => {
    const connection = await createConnection();

    try {
      const {
        jadwal_booking,
        nama,
        id_pemancingan,
        durasi,
        posisi_tempat,
        harga_tempat,
        metode_bayar,
        items = [],
      } = request.body;

      // ===== VALIDASI =====
      if (!nama || !posisi_tempat || !metode_bayar) {
        return reply.status(400).send({ error: "Data tidak lengkap" });
      }

      const userId = request.user.userId;
      const jadwal = new Date(jadwal_booking);
      if (!jadwal_booking || !Number.isFinite(jadwal.getTime()) || jadwal.getTime() <= Date.now() || !Number.isInteger(durasi) || durasi < 1 || !id_pemancingan) {
        return reply.code(400).send({ error: "Jadwal atau durasi booking tidak valid" });
      }

      // Validasi pemesanan minimal H-2 jam
      const batasPemesanan = Date.now() + 2 * 60 * 60 * 1000;

      if (jadwal.getTime() <= batasPemesanan) {
        return reply.code(400).send({
          error: "Pemesanan harus dilakukan lebih dari 2 jam sebelum jadwal memancing."
        });
      }
      const jadwalUtc = jadwal.toISOString().slice(0,19).replace("T"," ");
      console.log("JADWAL DARI FRONTEND:", jadwal_booking);
      console.log("JADWAL MASUK DATABASE:", jadwalUtc);

      console.log("Pemesanan untuk user ID:", userId);
      console.log("Payload pemesanan:", {
        userId,
        nama,
        id_pemancingan,
        durasi,
        posisi_tempat,
        harga_tempat,
        metode_bayar,
        items,
      });

      await connection.beginTransaction();

      // ===== HITUNG TOTAL ALAT =====
      let totalAlat = 0;
      for (const item of items) {
        if (!item.id_alat || !item.jumlah) {
          throw new Error("Data alat tidak lengkap");
        }

        const [alatRows] = await connection.execute(
          "SELECT harga, stok FROM alat WHERE id_alat = ? FOR UPDATE",
          [item.id_alat]
        );

        if (alatRows.length === 0) {
          throw new Error(`Alat dengan id ${item.id_alat} tidak ditemukan`);
        }

        // Cek stok tersedia
        const stokTersedia = alatRows[0].stok;
        if (stokTersedia < item.jumlah) {
          throw new Error(`Stok alat ${item.id_alat} tidak mencukupi`);
        }

        const hargaSatuan = alatRows[0].harga;
        const subtotal = hargaSatuan * item.jumlah;

        item.harga_satuan = hargaSatuan;
        item.subtotal = subtotal;
        totalAlat += subtotal;

        // Update stok alat
        await connection.execute(
          "UPDATE alat SET stok = stok - ? WHERE id_alat = ?",
          [item.jumlah, item.id_alat]
        );
      }

      // ===== TOTAL HARGA =====
      const totalHarga = (harga_tempat || 0) + totalAlat;

      // ===== INSERT PEMESANAN =====
      const [pemesananResult] = await connection.execute(
        `INSERT INTO pemesanan
        (id_user, nama, id_pemancingan, durasi, posisi_tempat,
        harga_tempat, total_harga, metode_bayar, jadwal_booking, status_booking)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          nama,
          id_pemancingan || null,
          durasi || null,
          posisi_tempat,
          harga_tempat || 0,
          totalHarga,
          metode_bayar,
          jadwalUtc,
          "aktif"
        ]
      );

      const idPemesanan = pemesananResult.insertId;

      // ===== INSERT DETAIL PEMESANAN =====
      for (const item of items) {
        await connection.execute(
          `INSERT INTO detail_pemesanan
          (id_pemesanan, id_alat, jumlah, harga_satuan, subtotal)
          VALUES (?, ?, ?, ?, ?)`,
          [
            idPemesanan,
            item.id_alat,
            item.jumlah,
            item.harga_satuan,
            item.subtotal,
          ]
        );
      }

      await connection.commit();

      console.log(`Pemesanan berhasil: id ${idPemesanan}, total Rp ${totalHarga}`);

      return reply.send({
        message: "Pemesanan berhasil",
        id_pemesanan: idPemesanan,
        total_harga: totalHarga,
      });
    } catch (err) {
      await connection.rollback();
      console.error("Error pemesanan:", err.message);
      return reply.status(500).send({ 
        error: err.message || "Terjadi kesalahan saat pemesanan" 
      });
    } finally {
      await connection.end();
    }
  });
}