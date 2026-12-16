import { createConnection } from '../database/db.js';

export default async function tempatRoutes(fastify, options) {
  fastify.get('/', async (request, reply) => {
    const conn = await createConnection();
    const [rows] = await conn.execute('SELECT * FROM pemancingan');
    await conn.end();

    reply.send(rows);
  });
}
