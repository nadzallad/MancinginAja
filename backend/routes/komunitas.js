import { createConnection } from '../database/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default function komunitasRoutes(fastify, options, done) {

  // POST: Tambah Data
  fastify.post('/', async (request, reply) => {
    const parts = request.parts();

    let nama = "";
    let lokasi = "";
    let anggota = 0;
    let deskripsi = "";
    let link_wa = "";
    let filename = null;

    for await (const part of parts) {
      if (part.type === 'field') {
        if (part.fieldname === 'nama') nama = part.value;
        if (part.fieldname === 'lokasi') lokasi = part.value;
        if (part.fieldname === 'anggota') anggota = part.value;
        if (part.fieldname === 'deskripsi') deskripsi = part.value;
        if (part.fieldname === 'link_wa' || part.fieldname === 'linkWa') link_wa = part.value;
      }
      if (part.type === 'file') {
        const uniqueName = Date.now() + path.extname(part.filename);
        filename = uniqueName;
        const uploadDir = path.join(__dirname, "../uploads");
        
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        
        const savePath = path.join(uploadDir, uniqueName);
        await new Promise((resolve, reject) => {
          const stream = fs.createWriteStream(savePath);
          part.file.pipe(stream);
          stream.on('finish', resolve);
          stream.on('error', reject);
        });
      }
    }

    if (!nama || !filename) {
        return reply.code(400).send({ message: "Nama atau Gambar kosong!" });
    }

    try {
        const conn = await createConnection();
        const [result] = await conn.execute(
            `INSERT INTO komunitas (nama, lokasi, anggota, deskripsi, gambar, link_wa) VALUES (?, ?, ?, ?, ?, ?)`,
            [nama, lokasi, anggota, deskripsi, filename, link_wa]
        );
        await conn.end();
        return reply.send({ message: "Berhasil", id: result.insertId });
    } catch (err) {
        console.error(err);
        return reply.code(500).send({ message: "Gagal Database" });
    }
  });

  // GET: List Data
  fastify.get('/', async (request, reply) => {
    const conn = await createConnection();
    const [rows] = await conn.execute("SELECT * FROM komunitas ORDER BY id DESC");
    await conn.end();
    return rows;
  });

  done();
}