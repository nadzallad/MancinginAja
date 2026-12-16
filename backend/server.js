import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyMultipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import path from 'path';
import { fileURLToPath } from 'url';
import { createConnection } from './database/db.js';

// Routes
import authRoutes from './routes/auth.js';
import pemesananRoutes from './routes/pemesananRoutes.js';
import tempatRoutes from './routes/tempat.js';
import alatRoutes from './routes/alat.js';
import userRoutes from './routes/user.js';
import komunitasRoutes from './routes/komunitas.js';
import transaksiRoutes from './routes/transaksi.js';
import hasilRoutes from './routes/hasilTangkapan.js';
import ulasanRoutes from './routes/ulasan.js';
import pemancinganRoutes from './routes/pemancingan.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fastify = Fastify({
  logger: {
    level: 'info'
  },
});

// MULTIPART - Maksimal ukuran foto 5 MB
await fastify.register(fastifyMultipart, {
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  }
});

// STATIC FOLDER - Untuk menampilkan gambar
await fastify.register(fastifyStatic, {
  root: path.join(__dirname, 'uploads'),
  prefix: '/uploads/',
});

// CORS
// CORS
await fastify.register(cors, {
  origin: [
    'http://localhost:3000',
    'http://localhost:8081',
    'http://localhost:19000',
    'http://10.0.2.2:3000',
    'http://10.0.2.2:8081',
    'http://10.0.2.2:19000',
    'http://192.168.100.220:3000',
    'http://192.168.100.220:8081',
    'http://192.168.100.220:19000',
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
});

// REGISTER ROUTES
fastify.register(authRoutes, { prefix: '/api' });
fastify.register(userRoutes, { prefix: '/api' });
fastify.register(pemesananRoutes, { prefix: '/api/pemesanan' });
fastify.register(tempatRoutes, { prefix: '/api/tempat' });
fastify.register(alatRoutes, { prefix: '/api/alat' });
fastify.register(komunitasRoutes, { prefix: '/api/komunitas' });
fastify.register(transaksiRoutes, { prefix: '/api/transaksi' });
fastify.register(hasilRoutes, { prefix: '/api' });
fastify.register(ulasanRoutes, { prefix: '/api/ulasan' });

console.log('✅ Semua routes terdaftar.');

// BASIC ROUTE
fastify.get('/', async () => ({
  message: '🎣 Mancingin Aja API - Ready!',
  version: '1.0.0',
  status: 'Running',
}));

// HEALTH CHECK
fastify.get('/health', async () => {
  try {
    const connection = await createConnection();
    await connection.end();
    return { server: 'OK', database: 'Connected' };
  } catch (error) {
    return { server: 'OK', database: 'Disconnected', error: error.message };
  }
});

// API EXAMPLES
fastify.get('/api/pemancingan', async () => {
  const connection = await createConnection();
  const [results] = await connection.execute('SELECT * FROM pemancingan');
  await connection.end();
  return results;
});

fastify.get('/api/alat', async () => {
  const connection = await createConnection();
  const [results] = await connection.execute(`
    SELECT a.*, p.nama_pemancingan, p.lokasi
    FROM alat a
    JOIN pemancingan p ON a.lokasi_alat = p.id_pemancingan
    WHERE a.stok > 0
  `);
  await connection.end();
  return results;
});

// START SERVER
const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    console.log('🚀 Server running on http://localhost:3000');
  } catch (err) {
    console.error('❌ Server error:', err);
    process.exit(1);
  }
};

start();
